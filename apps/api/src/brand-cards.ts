import { createHash } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';
import type { FastifyInstance } from 'fastify';
import type { components } from '../../../packages/contracts/generated.ts';
import spec from '../../../packages/contracts/openapi.json' with { type: 'json' };
import { Conflict } from './app.ts';
import { PetInvalid } from './pets.ts';
import { requestIdentity } from './request-context.ts';
import { emptyObjectSchema } from './validation.ts';
type Preferences = components['schemas']['BrandCardPreferences'];
type Write = components['schemas']['BrandCardPreferencesWrite'];
type Approvals = components['schemas']['BrandCardApprovals'];
type ApprovalWrite = components['schemas']['BrandCardApprovalsWrite'];
const ids = spec.components.schemas.BrandCardPreferencesWrite.properties.order.items
  .enum as Write['order'];
export const initialBrandCards = (): Preferences => ({
  order: [...ids],
  deleted: [],
  version: 0,
  updatedAt: null,
});
export function validateBrandCards(input: Write) {
  const partition = [...input.order, ...input.deleted];
  if (
    partition.length !== ids.length ||
    new Set(partition).size !== ids.length ||
    partition.some((id) => !ids.includes(id))
  )
    throw new PetInvalid();
}
export interface BrandCardStore {
  readApprovals(): Promise<Approvals>;
  saveApprovals(input: ApprovalWrite, actor: string): Promise<Approvals>;
  read(): Promise<Preferences>;
  save(input: Write, actor: string): Promise<Preferences>;
}
function project(data: FirebaseFirestore.DocumentData): Preferences {
  const { order, deleted, version, updatedAt } = data;
  return { order, deleted, version, updatedAt };
}
export function brandCardStore(db: Firestore): BrandCardStore {
  const ref = db.doc('businessSettings/brandCards');
  return {
    ...brandCardApprovalStore(db),
    async read() {
      const doc = await ref.get();
      return doc.exists ? project(doc.data()!) : initialBrandCards();
    },
    async save(input, actor) {
      validateBrandCards(input);
      const signature = createHash('sha256')
        .update(JSON.stringify([actor, input.version, input.order, input.deleted]))
        .digest('hex');
      return db.runTransaction(async (tx) => {
        const receipt = db.doc('brandCardOperations/' + input.operationId);
        const [old, op] = await Promise.all([tx.get(ref), tx.get(receipt)]);
        if (op.exists) {
          if (op.data()!.signature !== signature) throw new Conflict();
          return project(op.data()!.result);
        }
        const previous = old.exists ? project(old.data()!) : initialBrandCards();
        if (previous.version !== input.version) throw new Conflict();
        const next = {
          order: input.order,
          deleted: input.deleted,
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
        tx.create(receipt, { actor, signature, at: next.updatedAt, result: next });
        return next;
      });
    },
  };
}
export function brandCardRoutes(api: FastifyInstance, store: BrandCardStore) {
  api.register(async (admin) => {
    admin.addHook('onRequest', async (req, reply) => {
      if (requestIdentity(req).admin !== true) return reply.code(403).send({ code: 'forbidden' });
    });
    admin.get(
      '/settings/brand-card-approvals',
      { schema: { querystring: emptyObjectSchema } },
      () => store.readApprovals(),
    );
    admin.put<{ Body: ApprovalWrite }>(
      '/settings/brand-card-approvals',
      {
        schema: {
          querystring: emptyObjectSchema,
          body: spec.components.schemas.BrandCardApprovalsWrite,
        },
      },
      (req) => store.saveApprovals(req.body, requestIdentity(req).uid),
    );
    admin.get('/settings/brand-cards', { schema: { querystring: emptyObjectSchema } }, () =>
      store.read(),
    );
    admin.put<{ Body: Write }>(
      '/settings/brand-cards',
      {
        schema: {
          querystring: emptyObjectSchema,
          body: spec.components.schemas.BrandCardPreferencesWrite,
        },
      },
      (req) => {
        validateBrandCards(req.body);
        return store.save(req.body, requestIdentity(req).uid);
      },
    );
  });
}

export const initialCardApprovals = (): Approvals => ({
  approved: [],
  version: 0,
  updatedAt: null,
});
const approvalIds = spec.components.schemas.BrandCardApprovalsWrite.properties.approved.items
  .enum as string[];
export function validateCardApprovals(input: ApprovalWrite) {
  if (
    !Array.isArray(input.approved) ||
    input.approved.length > approvalIds.length ||
    new Set(input.approved).size !== input.approved.length ||
    input.approved.some((id) => !approvalIds.includes(id))
  )
    throw new PetInvalid();
}
function projectApprovals(data: FirebaseFirestore.DocumentData): Approvals {
  return { approved: data.approved, version: data.version, updatedAt: data.updatedAt };
}
export function brandCardApprovalStore(
  db: Firestore,
): Pick<BrandCardStore, 'readApprovals' | 'saveApprovals'> {
  const ref = db.doc('businessSettings/brandCardApprovals');
  return {
    async readApprovals() {
      const doc = await ref.get();
      return doc.exists ? projectApprovals(doc.data()!) : initialCardApprovals();
    },
    async saveApprovals(input, actor) {
      validateCardApprovals(input);
      const signature = createHash('sha256')
        .update(JSON.stringify([actor, input.version, input.approved]))
        .digest('hex');
      return db.runTransaction(async (tx) => {
        const receipt = db.doc('brandCardApprovalOperations/' + input.operationId);
        const [old, op] = await Promise.all([tx.get(ref), tx.get(receipt)]);
        if (op.exists) {
          if (op.data()!.signature !== signature) throw new Conflict();
          return projectApprovals(op.data()!.result);
        }
        const before = old.exists ? projectApprovals(old.data()!) : initialCardApprovals();
        if (before.version !== input.version) throw new Conflict();
        const after = {
          approved: input.approved,
          version: input.version + 1,
          updatedAt: new Date().toISOString(),
        };
        tx.set(ref, after);
        tx.create(ref.collection('history').doc(String(after.version)), {
          actor,
          at: after.updatedAt,
          before,
          after,
        });
        tx.create(receipt, { actor, signature, at: after.updatedAt, result: after });
        return after;
      });
    },
  };
}
