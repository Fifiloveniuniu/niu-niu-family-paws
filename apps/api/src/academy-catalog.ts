import { createHash } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { FastifyInstance } from 'fastify';
import { Conflict } from './app.ts';
import { requestIdentity } from './request-context.ts';

// Drafts are private to administrators. Publishing and student access are separate workflows.
export type AcademyLesson = { title: string; videoUrl: string };
export type AcademyCourse = { title: string; description: string; lessons: AcademyLesson[] };
export type AcademyCatalog = { version: number; courses: AcademyCourse[] };
export type AcademyCatalogWrite = {
  version: number;
  operationId: string;
  courses: AcademyCourse[];
};
export interface AcademyCatalogStore {
  read(): Promise<AcademyCatalog>;
  save(input: AcademyCatalogWrite, actor: string): Promise<AcademyCatalog>;
}
const text = (v: unknown, max: number, required = false): v is string =>
  typeof v === 'string' &&
  v.length <= max &&
  (!required || !!v.trim()) &&
  !/[\u0000-\u001f]/.test(v);
function videoUrl(v: unknown): boolean {
  if (!text(v, 2048)) return false;
  if (v === '') return true;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function validAcademyCourses(value: unknown): value is AcademyCourse[] {
  return (
    Array.isArray(value) &&
    value.length <= 50 &&
    value.every(
      (course) =>
        course &&
        typeof course === 'object' &&
        Object.keys(course).sort().join() === 'description,lessons,title' &&
        text(course.title, 160, true) &&
        text(course.description, 2000) &&
        Array.isArray(course.lessons) &&
        course.lessons.length <= 100 &&
        course.lessons.every((lesson: unknown) => {
          if (!lesson || typeof lesson !== 'object') return false;
          const item = lesson as AcademyLesson;
          return (
            Object.keys(item).sort().join() === 'title,videoUrl' &&
            text(item.title, 160, true) &&
            videoUrl(item.videoUrl)
          );
        }),
    )
  );
}
export function academyCatalogStore(db: Firestore): AcademyCatalogStore {
  const ref = db.doc('businessSettings/academyCatalog');
  return {
    async read() {
      const doc = await ref.get();
      if (!doc.exists) return { version: 0, courses: [] };
      const data = doc.data()!;
      if (
        !Number.isSafeInteger(data.version) ||
        data.version < 0 ||
        !validAcademyCourses(data.courses)
      )
        throw Error('Academy catalog unavailable');
      return { version: data.version, courses: data.courses };
    },
    async save(input, actor) {
      const signature = createHash('sha256')
        .update(JSON.stringify([actor, input]))
        .digest('hex');
      return db.runTransaction(async (tx) => {
        const receipt = db.doc('academyCatalogOperations/' + input.operationId);
        const [current, prior] = await Promise.all([tx.get(ref), tx.get(receipt)]);
        if (prior.exists) {
          if (prior.data()!.signature !== signature) throw new Conflict();
          return prior.data()!.result as AcademyCatalog;
        }
        const version = current.exists ? current.data()!.version : 0;
        if (version !== input.version) throw new Conflict();
        const next = { version: version + 1, courses: input.courses };
        tx.set(ref, next);
        tx.create(ref.collection('history').doc(String(next.version)), {
          actor,
          at: new Date().toISOString(),
          before: current.data() ?? null,
          after: next,
        });
        tx.create(receipt, { signature, result: next });
        return next;
      });
    },
  };
}
export function academyCatalogRoutes(api: FastifyInstance, store: AcademyCatalogStore) {
  api.register(async (admin) => {
    admin.addHook('onRequest', async (req, reply) => {
      if (requestIdentity(req).admin !== true) return reply.code(403).send({ code: 'forbidden' });
    });
    admin.get('/academy/catalog', () => store.read());
    admin.put<{ Body: AcademyCatalogWrite }>(
      '/academy/catalog',
      {
        bodyLimit: 131072,
        schema: {
          body: {
            type: 'object',
            additionalProperties: false,
            required: ['version', 'operationId', 'courses'],
            properties: {
              version: { type: 'integer', minimum: 0, maximum: 1000000000 },
              operationId: { type: 'string', format: 'uuid' },
              courses: { type: 'array' },
            },
          },
        },
      },
      async (req, reply) => {
        if (!validAcademyCourses(req.body.courses))
          return reply.code(400).send({ code: 'invalid_input' });
        return store.save(req.body, requestIdentity(req).uid);
      },
    );
  });
}
