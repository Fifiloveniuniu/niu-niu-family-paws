import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { randomUUID } from 'node:crypto';
import { pricingStore, initialPricing } from '../apps/api/src/pricing.ts';
test('estimate tax persists with versioning, retry safety and preservation for older writers', async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Emulator required');
  const app = initializeApp(
    { projectId: 'demo-estimate-tax-' + Date.now() },
    'estimate-tax-' + Date.now(),
  );
  const db = getFirestore(app);
  const store = pricingStore(db);
  try {
    const initial = initialPricing();
    const write = {
      rates: initial.rates,
      holidays: initial.holidays,
      holidayPercent: initial.holidayPercent,
      version: 0,
      operationId: randomUUID(),
      estimateTax: {
        percent: 9.375,
        included: false,
        rounding: 'floor',
        taxableRateIds: [initial.rates[0].id],
      },
    };
    const saved = await store.save(write, 'test-admin');
    assert.deepEqual((await store.get()).estimateTax, write.estimateTax);
    assert.equal((await store.save(write, 'test-admin')).version, saved.version);
    await assert.rejects(() => store.save(write, 'another-admin'));
    const legacy = { ...write, version: saved.version, operationId: randomUUID() };
    delete legacy.estimateTax;
    assert.deepEqual((await store.save(legacy, 'test-admin')).estimateTax, write.estimateTax);
    const version = (await store.get()).version;
    const cleared = await store.save(
      { ...legacy, version, operationId: randomUUID(), estimateTax: null },
      'test-admin',
    );
    assert.equal(cleared.estimateTax, null);
  } finally {
    await db.recursiveDelete(db.doc('configuration/pricing'));
    const operations = await db.collection('pricingOperations').get();
    await Promise.all(operations.docs.map((doc) => doc.ref.delete()));
    await deleteApp(app);
  }
});
