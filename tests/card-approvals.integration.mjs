import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { brandCardStore } from '../apps/api/src/brand-cards.ts';
import { Conflict } from '../apps/api/src/app.ts';
test('owner card approvals persist once per identical receipt, reject stale/changed retries and retain audit', async () => {
  if (
    process.env.GCLOUD_PROJECT !== 'demo-niu-niu' ||
    process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8085'
  )
    throw Error('Isolated local demo only');
  const app = initializeApp(
    { projectId: 'demo-niu-niu' },
    'brand-card-approval-receipts-' + Date.now(),
  );
  const db = getFirestore(app),
    store = brandCardStore(db),
    ref = db.doc('businessSettings/brandCardApprovals');
  const old = await ref.get(),
    previous = await store.readApprovals();
  const input = {
    approved: previous.approved.includes('cuddle')
      ? previous.approved.filter((id) => id !== 'cuddle')
      : [...previous.approved, 'cuddle'],
    version: previous.version,
    operationId: randomUUID(),
  };
  try {
    const [first, repeat] = await Promise.all([
      store.saveApprovals(input, 'test-brand-admin'),
      store.saveApprovals(input, 'test-brand-admin'),
    ]);
    assert.deepEqual(first, repeat);
    assert.equal(first.version, previous.version + 1);
    assert.deepEqual((await store.readApprovals()).approved, input.approved);
    assert.equal(
      (await ref.collection('history').doc(String(first.version)).get()).data().actor,
      'test-brand-admin',
    );
    await assert.rejects(
      store.saveApprovals({ ...input, operationId: randomUUID() }, 'test-brand-admin'),
      Conflict,
    );
    await assert.rejects(
      store.saveApprovals(
        {
          ...input,
          approved: input.approved.includes('classic')
            ? input.approved.filter((id) => id !== 'classic')
            : [...input.approved, 'classic'],
        },
        'test-brand-admin',
      ),
      Conflict,
    );
    await assert.rejects(store.saveApprovals(input, 'another-actor'), Conflict);
  } finally {
    // Restore only if this test still owns the version; never overwrite another local administrator.
    await db.runTransaction(async (tx) => {
      const current = await tx.get(ref);
      if (current.data()?.version !== previous.version + 1)
        throw Error('Concurrent local edit; preserve it');
      if (old.exists) tx.set(ref, old.data());
      else tx.delete(ref);
      tx.delete(ref.collection('history').doc(String(previous.version + 1)));
      tx.delete(db.doc('brandCardApprovalOperations/' + input.operationId));
    });
    await deleteApp(app);
  }
});
