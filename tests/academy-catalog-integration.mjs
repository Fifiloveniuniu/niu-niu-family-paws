import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { academyCatalogStore } from '../apps/api/src/academy-catalog.ts';

test('academy draft saves are transactional, idempotent and versioned', async (t) => {
  const app = initializeApp({ projectId: 'demo-academy-' + randomUUID() }, randomUUID());
  t.after(() => deleteApp(app));
  const store = academyCatalogStore(getFirestore(app));
  const input = {
    version: 0,
    operationId: randomUUID(),
    courses: [{ title: 'Draft', description: '', lessons: [] }],
  };
  assert.deepEqual(await store.read(), { version: 0, courses: [] });
  const result = await store.save(input, 'admin');
  assert.equal(result.version, 1);
  assert.deepEqual(await store.save(input, 'admin'), result);
  await assert.rejects(store.save({ ...input, courses: [] }, 'admin'));
  await assert.rejects(store.save({ ...input, operationId: randomUUID() }, 'admin'));
  assert.deepEqual(await store.read(), result);
});
