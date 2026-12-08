import test from 'node:test';
import assert from 'node:assert/strict';
import { initialPricing } from '../apps/api/src/pricing.ts';
import {
  newEstimatePet,
  newEstimateService,
  estimatePublicVisit,
  convertPublicWeight,
  listedEstimateServices,
} from '../packages/pricing/public-estimate.ts';
function pet(id = 'one') {
  const value = newEstimatePet(id);
  value.weight = '8';
  Object.assign(value.services[0], { arrival: '2030-01-01', pickup: '2030-01-03' });
  return value;
}
test('combined estimates itemize pets, service ranges, holidays and matched rows', () => {
  const config = initialPricing();
  config.holidays = ['2030-01-02'];
  const first = pet();
  const second = pet('two');
  second.services[0].pickup = '2030-01-01';
  const listed = listedEstimateServices(config, 'dog')[0];
  first.services.push({ ...newEstimateService('bath'), kind: 'bath', category: listed.id });
  const quote = estimatePublicVisit(config, [first, second]);
  assert.equal(quote.lines.length, 3);
  assert.deepEqual(quote.lines[0].holidayDates, ['2030-01-02']);
  assert.equal(
    quote.totalCents,
    quote.lines.reduce((sum, line) => sum + line.totalCents, 0),
  );
  assert.equal(quote.lines[1].totalCents, listed.minCents);
  assert.equal(quote.rateIds.length, 2);
  first.services.pop();
  assert.equal(estimatePublicVisit(config, [first, second]).rateIds.length, 1);
});
test('unit round trips retain exact boarding band boundaries', () => {
  const config = initialPricing();
  const value = pet();
  const original = estimatePublicVisit(config, [value]);
  let converted = value;
  for (let index = 0; index < 10; index++)
    converted = convertPublicWeight(convertPublicWeight(converted, 'kg'), 'lb');
  assert.equal(converted.weight, '8');
  assert.equal(estimatePublicVisit(config, [converted]).totalCents, original.totalCents);
  assert.deepEqual(estimatePublicVisit(config, [converted]).rateIds, original.rateIds);
});
test('incomplete, invalid and unavailable lines prevent a misleading grand total', () => {
  const config = initialPricing();
  for (const patch of [
    { arrival: '2030-02-30' },
    { pickup: '2029-01-01' },
    { startTime: '12:00', endTime: '' },
    { arrival: '2030-01-01', pickup: '2030-01-01', startTime: '13:00', endTime: '12:00' },
    { kind: 'grooming', category: '' },
  ]) {
    const value = pet();
    Object.assign(value.services[0], patch);
    assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
  }
  const cat = { ...pet(), species: 'cat' };
  assert.equal(estimatePublicVisit(config, [cat]).totalCents, null);
  assert.equal(estimatePublicVisit(null, [pet()]).totalCents, null);
});
test('inclusive boarding overlaps are rejected per pet, separate ranges and pets are allowed', () => {
  const config = initialPricing();
  const value = pet();
  value.services.push({
    ...newEstimateService('second'),
    arrival: '2030-01-03',
    pickup: '2030-01-04',
  });
  assert.equal(estimatePublicVisit(config, [value]).lines[0].issue, 'overlap');
  assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
  value.services[1].arrival = '2030-01-04';
  assert.ok(estimatePublicVisit(config, [value]).totalCents > 0);
  assert.ok(estimatePublicVisit(config, [pet(), pet('two')]).totalCents > 0);
});

test('service types keep bath, grooming and extras separate and unpriced services cannot quote', () => {
  const config = initialPricing();
  const bath = listedEstimateServices(config, 'dog', 'bath');
  const grooming = listedEstimateServices(config, 'dog', 'grooming');
  const extras = listedEstimateServices(config, 'dog', 'extras');
  assert.ok(bath.length && grooming.length && extras.length);
  assert.ok(bath.every((rate) => rate.source === 'price2.jpg' && rate.kind === 'service'));
  assert.ok(grooming.every((rate) => rate.source === 'price3.jpg'));
  assert.ok(extras.every((rate) => rate.kind === 'addon'));
  const value = pet();
  Object.assign(value.services[0], { kind: 'bath', category: grooming[0].id });
  assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
  value.services[0].category = bath[0].id;
  assert.equal(estimatePublicVisit(config, [value]).totalCents, bath[0].minCents);
  for (const kind of ['visit', 'walk', 'training']) {
    value.services[0].kind = kind;
    assert.equal(estimatePublicVisit(config, [value]).lines[0].issue, 'noRate');
  }
});

test('grooming derives the published size and coat row from pounds or kilograms', () => {
  const config = initialPricing();
  const value = pet();
  value.services = [{ ...newEstimateService('groom'), kind: 'grooming', coat: 'straight' }];
  for (const [weight, coat, cents] of [
    ['8', 'straight', 8000],
    ['10', 'straight', 9500],
    ['20', 'straight', 12000],
    ['40', 'straight', 15000],
    ['8', 'curly', 11000],
    ['20', 'curly', 14500],
    ['61', 'curly', 19500],
  ]) {
    value.weight = weight;
    value.services[0].coat = coat;
    const original = estimatePublicVisit(config, [value]);
    assert.equal(original.totalCents, cents);
    const converted = estimatePublicVisit(config, [convertPublicWeight(value, 'kg')]);
    assert.equal(converted.totalCents, cents);
    assert.deepEqual(converted.rateIds, original.rateIds);
  }
  for (const [weight, coat] of [
    ['60', 'curly'],
    ['61', 'straight'],
    ['0', 'straight'],
    ['8', ''],
  ]) {
    value.weight = weight;
    value.services[0].coat = coat;
    assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
  }
  value.weight = '8';
  value.services[0].coat = 'straight';
  const rateId = estimatePublicVisit(config, [value]).rateIds[0];
  config.rates.find((rate) => rate.id === rateId).minCents = 9900;
  config.rates.find((rate) => rate.id === rateId).maxCents = 9900;
  assert.equal(estimatePublicVisit(config, [value]).totalCents, 9900);
  config.rates.find((rate) => rate.id === rateId).active = false;
  assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
});

test('add-ons are included once inside the matching service bundle and highlight all rows', () => {
  const config = initialPricing();
  const value = pet();
  const bath = listedEstimateServices(config, 'dog', 'bath')[0];
  const addon = listedEstimateServices(config, 'dog', 'extras')[0];
  value.services = [
    {
      ...newEstimateService('bath'),
      kind: 'bath',
      category: bath.id,
      addonIds: [addon.id, addon.id],
    },
  ];
  let result = estimatePublicVisit(config, [value]);
  assert.equal(result.lines.length, 1);
  assert.equal(result.totalCents, bath.minCents + addon.minCents);
  assert.deepEqual(result.rateIds, [bath.id, addon.id]);
  value.services[0].addonIds = [listedEstimateServices(config, 'cat', 'extras')[0].id];
  assert.equal(estimatePublicVisit(config, [value]).totalCents, null);
  value.services[0].addonIds = [];
  assert.equal(estimatePublicVisit(config, [value]).totalCents, bath.minCents);
});
