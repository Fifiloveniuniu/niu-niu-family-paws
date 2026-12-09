import { createHash } from 'node:crypto';
import { Timestamp, FieldValue, type Firestore } from 'firebase-admin/firestore';
import type { FastifyInstance } from 'fastify';
import {
  analyticsPages,
  analyticsEvents,
  analyticsSources,
  type AnalyticsEvent,
  type AnalyticsReport,
  type AnalyticsRow,
} from '../../../packages/discovery/analytics.ts';
import { discoveryLanguages } from '../../../packages/discovery/model.ts';
import type { DiscoveryStore } from './discovery.ts';
import { requestIdentity } from './request-context.ts';
export interface AnalyticsStore {
  record(event: AnalyticsEvent): Promise<void>;
  read(from: string, through: string): Promise<AnalyticsRow[]>;
}
export function analyticsStore(db: Firestore): AnalyticsStore {
  return {
    async record(event) {
      const now = Date.now(),
        day = new Date(now).toISOString().slice(0, 10);
      const { eventId, ...dimensions } = event;
      const key = [day, ...Object.values(dimensions)].join(':');
      const row = db.doc('siteAnalytics/' + createHash('sha256').update(key).digest('hex'));
      const receipt = db.doc(
        'siteAnalyticsReceipts/' + createHash('sha256').update(eventId).digest('hex'),
      );
      await db.runTransaction(async (tx) => {
        const old = await tx.get(receipt);
        if (old.exists) return;
        tx.create(receipt, { expiresAt: Timestamp.fromMillis(now + 7 * 86400000) });
        tx.set(
          row,
          {
            ...dimensions,
            day,
            count: FieldValue.increment(1),
            expiresAt: Timestamp.fromMillis(now + 90 * 86400000),
          },
          { merge: true },
        );
      });
    },
    async read(from, through) {
      const docs = await db
        .collection('siteAnalytics')
        .where('day', '>=', from)
        .where('day', '<=', through)
        .get();
      return docs.docs.map((doc) => {
        const { expiresAt, ...row } = doc.data();
        return row as AnalyticsRow;
      });
    },
  };
}
const eventSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['eventId', 'surface', 'page', 'event', 'language', 'source'],
  properties: {
    eventId: { type: 'string', format: 'uuid' },
    surface: { type: 'string', enum: ['marketing', 'app'] },
    page: { type: 'string', enum: analyticsPages },
    event: { type: 'string', enum: analyticsEvents },
    language: { type: 'string', enum: discoveryLanguages },
    source: { type: 'string', enum: analyticsSources },
  },
};
export function analyticsPublicRoutes(
  app: FastifyInstance,
  store: AnalyticsStore,
  settings: DiscoveryStore,
) {
  app.post<{ Body: AnalyticsEvent }>(
    '/api/public/analytics',
    {
      bodyLimit: 2048,
      config: { rateLimit: { max: 60, timeWindow: '1 minute' } },
      schema: { body: eventSchema },
    },
    async (req, reply) => {
      const input = req.body;
      if ((input.surface === 'app') !== input.page.startsWith('app-'))
        return reply.code(400).send({ code: 'invalid_input' });
      if ((await settings.read()).analyticsEnabled) await store.record(input);
      return reply.code(204).send();
    },
  );
}
export function analyticsAdminRoutes(
  api: FastifyInstance,
  store: AnalyticsStore,
  settings: DiscoveryStore,
) {
  api.get<{ Querystring: { from: string; through: string } }>(
    '/site-analytics',
    {
      schema: {
        querystring: {
          type: 'object',
          additionalProperties: false,
          required: ['from', 'through'],
          properties: {
            from: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
            through: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
          },
        },
      },
    },
    async (req, reply) => {
      if (requestIdentity(req).admin !== true) return reply.code(403).send({ code: 'forbidden' });
      const { from, through } = req.query;
      if (
        !Number.isFinite(Date.parse(from)) ||
        !Number.isFinite(Date.parse(through)) ||
        new Date(from).toISOString().slice(0, 10) !== from ||
        new Date(through).toISOString().slice(0, 10) !== through ||
        through > new Date().toISOString().slice(0, 10) ||
        through < from ||
        Date.parse(through) - Date.parse(from) > 89 * 86400000 ||
        from < new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10)
      )
        return reply.code(400).send({ code: 'invalid_input' });
      return {
        from,
        through,
        rows: await store.read(from, through),
        enabled: (await settings.read()).analyticsEnabled,
        retentionDays: 90,
      } satisfies AnalyticsReport;
    },
  );
}
