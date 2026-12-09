import { createHash } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { FastifyInstance } from 'fastify';
import {
  defaultDiscovery,
  discoveryPages,
  discoveryLanguages,
  type DiscoveryConfig,
} from '../../../packages/discovery/model.ts';
import { requestIdentity } from './request-context.ts';
import { Conflict } from './app.ts';
export type DiscoveryWrite = { version: number; operationId: string; config: DiscoveryConfig };
export interface DiscoveryStore {
  read(): Promise<DiscoveryConfig>;
  save(input: DiscoveryWrite, actor: string): Promise<DiscoveryConfig>;
}
export function validDiscovery(value: unknown): value is DiscoveryConfig {
  if (!value || typeof value !== 'object') return false;
  const c = value as DiscoveryConfig;
  if (
    Object.keys(c).sort().join() !==
    ['version', 'updatedAt', 'canonicalOrigin', 'analyticsEnabled', 'providers', 'pages']
      .sort()
      .join()
  )
    return false;
  try {
    if (c.canonicalOrigin.length > 254) return false;
    const u = new URL(c.canonicalOrigin);
    if (u.protocol !== 'https:' || u.origin !== c.canonicalOrigin || u.username || u.password)
      return false;
  } catch {
    return false;
  }
  if (
    typeof c.analyticsEnabled !== 'boolean' ||
    !Number.isSafeInteger(c.version) ||
    c.version < 0 ||
    !(c.updatedAt === null || typeof c.updatedAt === 'string') ||
    !Array.isArray(c.providers) ||
    new Set(c.providers).size !== c.providers.length ||
    c.providers.length < 1 ||
    c.providers.length > 8 ||
    c.providers.some(
      (v) => typeof v !== 'string' || !v.trim() || v.length > 40 || /[<>\u0000-\u001f]/.test(v),
    )
  )
    return false;
  if (!c.pages || Object.keys(c.pages).sort().join() !== [...discoveryPages].sort().join())
    return false;
  for (const page of discoveryPages) {
    if (
      !c.pages[page] ||
      Object.keys(c.pages[page]).sort().join() !== [...discoveryLanguages].sort().join()
    )
      return false;
    for (const lang of discoveryLanguages) {
      const p = c.pages[page][lang];
      if (!p || Object.keys(p).sort().join() !== ['answer', 'description', 'title'].join())
        return false;
      for (const [key, max] of [
        ['title', 120],
        ['description', 500],
        ['answer', 1200],
      ] as const)
        if (
          typeof p[key] !== 'string' ||
          p[key].length > max ||
          /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(p[key]) ||
          (key !== 'answer' && !p[key].trim())
        )
          return false;
    }
  }
  return true;
}
function projectDiscovery(data: FirebaseFirestore.DocumentData): DiscoveryConfig {
  const { version, updatedAt, canonicalOrigin, analyticsEnabled, providers, pages } = data;
  const config = { version, updatedAt, canonicalOrigin, analyticsEnabled, providers, pages };
  if (!validDiscovery(config)) throw Error('Discovery configuration unavailable');
  return config;
}
export function discoveryStore(db: Firestore): DiscoveryStore {
  const ref = db.doc('businessSettings/discovery');
  return {
    async read() {
      const doc = await ref.get();
      return doc.exists ? projectDiscovery(doc.data()!) : defaultDiscovery();
    },
    async save(input, actor) {
      const signature = createHash('sha256')
        .update(JSON.stringify([actor, input]))
        .digest('hex');
      return db.runTransaction(async (tx) => {
        const receipt = db.doc('discoveryOperations/' + input.operationId);
        const [old, op] = await Promise.all([tx.get(ref), tx.get(receipt)]);
        if (op.exists) {
          if (op.data()!.signature !== signature) throw new Conflict();
          return op.data()!.result as DiscoveryConfig;
        }
        const previous = old.exists ? projectDiscovery(old.data()!) : defaultDiscovery();
        if (previous.version !== input.version) throw new Conflict();
        const next = {
          ...input.config,
          version: input.version + 1,
          updatedAt: new Date().toISOString(),
        };
        tx.set(ref, next);
        tx.create(ref.collection('history').doc(String(next.version)), {
          actor,
          at: next.updatedAt,
          before: previous,
          after: next,
        });
        tx.create(receipt, { signature, result: next, actor });
        return next;
      });
    },
  };
}
export function discoveryAdminRoutes(api: FastifyInstance, store: DiscoveryStore) {
  api.register(async (admin) => {
    admin.addHook('onRequest', async (req, reply) => {
      if (requestIdentity(req).admin !== true) return reply.code(403).send({ code: 'forbidden' });
    });
    admin.get('/settings/discovery', () => store.read());
    admin.put<{ Body: DiscoveryWrite }>(
      '/settings/discovery',
      {
        bodyLimit: 131072,
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            required: ['version', 'operationId', 'config'],
            properties: {
              version: { type: 'integer', minimum: 0, maximum: 1000000000 },
              operationId: { type: 'string', format: 'uuid' },
              config: { type: 'object' },
            },
          },
        },
      },
      async (req, reply) => {
        if (!validDiscovery(req.body.config) || req.body.config.version !== req.body.version)
          return reply.code(400).send({ code: 'invalid_input' });
        return store.save(req.body, requestIdentity(req).uid);
      },
    );
  });
}
