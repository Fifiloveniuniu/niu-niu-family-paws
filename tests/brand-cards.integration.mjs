import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { brandCardStore } from '../apps/api/src/brand-cards.ts';
import { Conflict } from '../apps/api/src/app.ts';
test('card preferences persist once per identical receipt, reject stale/changed retries and retain audit', async () => {
  if (
    process.env.GCLOUD_PROJECT !== 'demo-niu-niu' ||
    process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8085'
  )
    throw Error('Isolated local demo only');
  const app = initializeApp({ projectId: 'demo-niu-niu' }, 'brand-card-receipts-' + Date.now());
  const db = getFirestore(app),
    store = brandCardStore(db),
    ref = db.doc('businessSettings/brandCards');
  const old = await ref.get(),
    previous = await store.read();
  const input = {
    order: [...previous.order].reverse(),
    deleted: [...previous.deleted],
    version: previous.version,
    operationId: randomUUID(),
  };
  try {
    const [first, repeat] = await Promise.all([
      store.save(input, 'test-brand-admin'),
      store.save(input, 'test-brand-admin'),
    ]);
    assert.deepEqual(first, repeat);
    assert.equal(first.version, previous.version + 1);
    assert.deepEqual((await store.read()).order, input.order);
    assert.equal(
      (await ref.collection('history').doc(String(first.version)).get()).data().actor,
      'test-brand-admin',
    );
    await assert.rejects(
      store.save({ ...input, operationId: randomUUID() }, 'test-brand-admin'),
      Conflict,
    );
    await assert.rejects(
      store.save({ ...input, order: [...input.order].reverse() }, 'test-brand-admin'),
      Conflict,
    );
    await assert.rejects(store.save(input, 'another-actor'), Conflict);
  } finally {
    // Restore only if this test still owns the version; never overwrite another local administrator.
    await db.runTransaction(async (tx) => {
      const current = await tx.get(ref);
      if (current.data()?.version !== previous.version + 1)
        throw Error('Concurrent local edit; preserve it');
      if (old.exists) tx.set(ref, old.data());
      else tx.delete(ref);
      tx.delete(ref.collection('history').doc(String(previous.version + 1)));
      tx.delete(db.doc('brandCardOperations/' + input.operationId));
    });
    await deleteApp(app);
  }
});
