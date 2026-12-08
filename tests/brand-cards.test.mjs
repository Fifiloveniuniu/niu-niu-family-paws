import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from '../apps/api/src/app.ts';
import { initialBrandCards, validateBrandCards } from '../apps/api/src/brand-cards.ts';
const cardStyles = ['classic', 'soft', 'minimal', 'illustrated'];
const write = () => {
  const { updatedAt, ...state } = initialBrandCards();
  return { ...state, operationId: randomUUID() };
};
test('card collection has one complete, unique partition including reversible delete-all', () => {
  assert.deepEqual(initialBrandCards().order, cardStyles);
  validateBrandCards(write());
  validateBrandCards({ ...write(), order: [], deleted: [...cardStyles] });
  for (const change of [
    (input) => input.order.pop(),
    (input) => input.deleted.push(input.order[0]),
    (input) => input.order.push('unknown'),
  ]) {
    const input = write();
    change(input);
    assert.throws(() => validateBrandCards(input));
  }
  const changed = initialBrandCards();
  changed.order.reverse();
  assert.notDeepEqual(changed, initialBrandCards());
});
test('brand-card preference routes require verified current administrator and reject role injection', async (t) => {
  let actor,
    calls = 0;
  const app = buildApp({
    store: {},
    verify: async (token) => ({
      uid: 'trusted-' + token,
      admin: token === 'admin' ? true : token === 'string-admin' ? 'true' : false,
      email_verified: token !== 'unverified',
      google: true,
    }),
    brandCards: {
      read: async () => initialBrandCards(),
      save: async (input, uid) => {
        calls++;
        actor = uid;
        return { ...initialBrandCards(), order: input.order, deleted: input.deleted, version: 1 };
      },
    },
  });
  t.after(() => app.close());
  assert.equal((await app.inject({ url: '/api/settings/brand-cards' })).statusCode, 401);
  for (const token of ['customer', 'employee', 'string-admin', 'unverified'])
    for (const method of ['GET', 'PUT'])
      assert.equal(
        (
          await app.inject({
            method,
            url: '/api/settings/brand-cards',
            headers: { authorization: 'Bearer ' + token },
            ...(method === 'PUT' ? { payload: write() } : {}),
          })
        ).statusCode,
        403,
      );
  for (const input of [
    { ...write(), actor: 'injected' },
    { ...write(), version: -1 },
    { ...write(), operationId: 'invalid' },
    { ...write(), order: ['classic', 'classic', 'minimal', 'illustrated'] },
    { ...write(), order: ['classic'] },
    { ...write(), deleted: ['classic'] },
  ])
    assert.equal(
      (
        await app.inject({
          method: 'PUT',
          url: '/api/settings/brand-cards',
          headers: { authorization: 'Bearer admin' },
          payload: input,
        })
      ).statusCode,
      400,
    );
  assert.equal(calls, 0);
  assert.equal(
    (
      await app.inject({
        url: '/api/settings/brand-cards?asCustomer=other',
        headers: { authorization: 'Bearer admin' },
      })
    ).statusCode,
    400,
  );
  const payload = write();
  payload.order.reverse();
  const saved = await app.inject({
    method: 'PUT',
    url: '/api/settings/brand-cards',
    headers: { authorization: 'Bearer admin' },
    payload,
  });
  assert.equal(saved.statusCode, 200);
  assert.equal(actor, 'trusted-admin');
  assert.deepEqual(saved.json().order, payload.order);
});

test('owner card approvals are administrator-only, validate all fifty IDs and derive the actor from authentication', async (t) => {
  const { initialCardApprovals, validateCardApprovals } =
    await import('../apps/api/src/brand-cards.ts');
  const { default: contract } = await import('../packages/contracts/openapi.json', {
    with: { type: 'json' },
  });
  const cardStyles =
    contract.components.schemas.BrandCardApprovalsWrite.properties.approved.items.enum;
  let calls = 0,
    actor;
  const app = buildApp({
    store: {},
    verify: async (token) => ({
      uid: 'trusted-' + token,
      admin: token === 'admin',
      email_verified: true,
      google: true,
    }),
    brandCards: {
      read: async () => initialBrandCards(),
      save: async () => initialBrandCards(),
      readApprovals: async () => initialCardApprovals(),
      saveApprovals: async (input, uid) => {
        calls++;
        actor = uid;
        return { approved: input.approved, version: 1, updatedAt: new Date().toISOString() };
      },
    },
  });
  t.after(() => app.close());
  const write = { approved: [...cardStyles], version: 0, operationId: randomUUID() };
  validateCardApprovals(write);
  assert.equal((await app.inject({ url: '/api/settings/brand-card-approvals' })).statusCode, 401);
  for (const token of ['customer', 'employee'])
    for (const method of ['GET', 'PUT'])
      assert.equal(
        (
          await app.inject({
            method,
            url: '/api/settings/brand-card-approvals',
            headers: { authorization: 'Bearer ' + token },
            ...(method === 'PUT' ? { payload: write } : {}),
          })
        ).statusCode,
        403,
      );
  for (const change of [
    { approved: ['unknown'] },
    { approved: ['classic', 'classic'] },
    { version: -1 },
    { operationId: 'bad' },
    { actor: 'spoof' },
  ])
    assert.equal(
      (
        await app.inject({
          method: 'PUT',
          url: '/api/settings/brand-card-approvals',
          headers: { authorization: 'Bearer admin' },
          payload: { ...write, ...change },
        })
      ).statusCode,
      400,
    );
  assert.equal(calls, 0);
  const saved = await app.inject({
    method: 'PUT',
    url: '/api/settings/brand-card-approvals',
    headers: { authorization: 'Bearer admin' },
    payload: write,
  });
  assert.equal(saved.statusCode, 200);
  assert.equal(saved.json().approved.length, 50);
  assert.equal(actor, 'trusted-admin');
});
