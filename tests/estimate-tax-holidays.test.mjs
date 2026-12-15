import test from 'node:test';
import assert from 'node:assert/strict';
import { initialPricing, validatePricing } from '../apps/api/src/pricing.ts';
import { newEstimatePet, estimatePublicVisit } from '../packages/pricing/public-estimate.ts';
import { estimateVisitTax, estimateLocationTaxPreview } from '../packages/pricing/estimate-tax.ts';
import { itemizeEstimateHolidays } from '../packages/pricing/estimate-holidays.ts';
const pet = () => {
  const p = newEstimatePet('tax-example');
  p.weight = '8';
  p.services[0].arrival = '2030-01-01';
  p.services[0].pickup = '2030-01-03';
  return p;
};
const setup = () => {
  const c = initialPricing();
  c.holidays = ['2030-01-02'];
  const rate = c.rates.find((r) => r.kind === 'boarding' && r.minWeightLb === 8);
  c.estimateTax = { percent: 9.375, included: false, rounding: 'floor', taxableRateIds: [rate.id] };
  return c;
};
test('an unconfirmed tax policy never becomes an invented zero tax or final total', () => {
  const c = initialPricing();
  const q = estimateVisitTax(c, [pet()]);
  assert.equal(q.configured, false);
  assert.equal(q.subtotalCents, 15600);
  assert.equal(q.taxCents, null);
  assert.equal(q.totalCents, null);
  assert.equal(estimateVisitTax(c, []).subtotalCents, null);
});
test('location preview illustrates tax on all listed items without changing the saved policy', () => {
  const c = initialPricing();
  const q = estimateLocationTaxPreview(c, [pet()], 8.75);
  assert.equal(q.illustrative, true);
  assert.equal(q.subtotalCents, 15600);
  assert.equal(q.taxCents, 1365);
  assert.equal(q.totalCents, 16965);
  assert.equal(c.estimateTax, undefined);
  assert.equal(estimateLocationTaxPreview(c, [pet()], null).taxCents, null);
  c.estimateTax = setup().estimateTax;
  assert.equal(estimateLocationTaxPreview(c, [pet()], 8.75).illustrative, false);
});
test('tax applies to selected prices including their holiday uplift with explicit cent rounding', () => {
  const c = setup();
  const q = estimateVisitTax(c, [pet()]);
  assert.equal(q.subtotalCents, 16640);
  assert.equal(q.taxCents, 1560);
  assert.equal(q.totalCents, 18200);
  c.estimateTax.taxableRateIds = [];
  assert.equal(estimateVisitTax(c, [pet()]).taxCents, 0);
  c.holidays = [];
  assert.equal(estimateVisitTax(c, [pet()]).taxCents, 0);
  c.estimateTax.taxableRateIds = [
    c.rates.find((r) => r.kind === 'boarding' && r.minWeightLb === 8).id,
  ];
  assert.equal(estimateVisitTax(c, [pet()]).taxCents, 1462);
  c.estimateTax.rounding = 'nearest';
  assert.equal(estimateVisitTax(c, [pet()]).taxCents, 1463);
});
test('prepaid boarding is untaxed and tax applies only to any uncovered amount', () => {
  const c = setup();
  const p = pet();
  const credit = { petId: p.id, serviceId: p.services[0].id, cents: 15600 };
  const holidayFee = estimateVisitTax(c, [p], null, credit);
  assert.equal(holidayFee.subtotalCents, 1040);
  assert.equal(holidayFee.taxCents, 97);
  assert.equal(holidayFee.totalCents, 1137);
  const partial = estimateVisitTax(c, [p], null, { ...credit, cents: 5200 });
  assert.equal(partial.subtotalCents, 11440);
  assert.equal(partial.taxCents, 1072);
  c.holidays = [];
  delete c.estimateTax;
  assert.deepEqual(estimateVisitTax(c, [p], null, credit), {
    subtotalCents: 0,
    taxCents: 0,
    totalCents: 0,
    configured: false,
  });
});
test('included tax is extracted once and never increases the listed total', () => {
  const c = setup();
  c.holidays = [];
  c.estimateTax.included = true;
  const q = estimateVisitTax(c, [pet()]);
  assert.equal(q.totalCents, 15600);
  assert.equal(q.taxCents, 1337);
  assert.equal(q.subtotalCents, 14263);
});
test('holiday date lines reconcile exactly to base and surcharge aggregates', () => {
  const c = setup();
  c.holidayPercent = 13;
  c.holidays = ['2030-01-01', '2030-01-03', '2030-01-03'];
  const line = estimatePublicVisit(c, [pet()]).lines[0];
  const rows = itemizeEstimateHolidays(line);
  assert.deepEqual(
    rows.map((r) => r.date),
    ['2030-01-01', '2030-01-03'],
  );
  assert.equal(
    rows.reduce((n, r) => n + r.baseCents, 0),
    line.boarding.holidayCents,
  );
  assert.equal(
    rows.reduce((n, r) => n + r.surchargeCents, 0),
    line.boarding.surchargeCents,
  );
  assert.equal(
    rows.reduce((n, r) => n + r.totalCents, 0) + line.boarding.normalCents,
    line.totalCents,
  );
  assert.deepEqual(
    itemizeEstimateHolidays(estimatePublicVisit(c, [newEstimatePet('incomplete')]).lines[0]),
    [],
  );
});
test('tax configuration rejects unknown prices and invalid financial input', () => {
  const c = setup();
  assert.doesNotThrow(() => validatePricing(c));
  for (const tax of [
    { ...c.estimateTax, percent: 101 },
    { ...c.estimateTax, percent: 0.0001 },
    { ...c.estimateTax, taxableRateIds: ['unknown'] },
    { ...c.estimateTax, rounding: 'up' },
  ])
    assert.throws(() => validatePricing({ ...c, estimateTax: tax }));
});

test('only verified administrators can change the estimate tax policy through the API', async () => {
  const { buildApp } = await import('../apps/api/src/app.ts');
  const config = setup();
  let writes = 0;
  const app = buildApp({
    store: {},
    verify: async (uid) => ({ uid, email_verified: true, admin: uid === 'owner' }),
    pricing: {
      get: async () => config,
      save: async (input) => {
        writes++;
        return { ...input, version: input.version + 1, updatedAt: new Date().toISOString() };
      },
    },
  });
  try {
    const body = { ...config, operationId: '80000000-0000-4000-8000-000000000001' };
    delete body.updatedAt;
    assert.equal(
      (await app.inject({ method: 'PUT', url: '/api/pricing', payload: body })).statusCode,
      401,
    );
    assert.equal(
      (
        await app.inject({
          method: 'PUT',
          url: '/api/pricing',
          headers: { authorization: 'Bearer employee' },
          payload: body,
        })
      ).statusCode,
      403,
    );
    const response = await app.inject({
      method: 'PUT',
      url: '/api/pricing',
      headers: { authorization: 'Bearer owner' },
      payload: body,
    });
    assert.equal(response.statusCode, 200, response.body);
    assert.deepEqual(response.json().estimateTax, config.estimateTax);
    assert.equal(writes, 1);
    assert.equal(
      (
        await app.inject({
          method: 'PUT',
          url: '/api/pricing',
          headers: { authorization: 'Bearer owner' },
          payload: { ...body, estimateTax: { ...config.estimateTax, percent: 101 } },
        })
      ).statusCode,
      400,
    );
    assert.equal(writes, 1);
  } finally {
    await app.close();
  }
});

test('boarding receipts split normal ranges around individual holiday dates', async () => {
  const { itemizeEstimateStay } = await import('../packages/pricing/estimate-holidays.ts');
  const c = setup();
  const p = pet();
  p.services[0].pickup = '2030-01-05';
  c.holidays = ['2030-01-03'];
  const line = estimatePublicVisit(c, [p]).lines[0];
  const rows = itemizeEstimateStay(line, p.services[0].arrival);
  assert.deepEqual(
    rows.map(({ kind, firstDay, lastDay }) => ({ kind, firstDay, lastDay })),
    [
      { kind: 'normal', firstDay: '2030-01-01', lastDay: '2030-01-02' },
      { kind: 'holiday', firstDay: '2030-01-03', lastDay: '2030-01-03' },
      { kind: 'normal', firstDay: '2030-01-04', lastDay: '2030-01-05' },
    ],
  );
  assert.equal(
    rows.reduce((sum, row) => sum + row.totalCents, 0),
    line.totalCents,
  );
  c.estimateTax.useLocationRate = true;
  assert.equal(estimateVisitTax(c, [p]).taxCents, null);
  assert.equal(estimateVisitTax(c, [p], 10).taxCents, Math.floor(line.totalCents / 10));
});
