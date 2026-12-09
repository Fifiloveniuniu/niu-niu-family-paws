import test from 'node:test';
import assert from 'node:assert/strict';
import { taxLookupService } from '../apps/api/src/tax-location.ts';
import { buildApp } from '../apps/api/src/app.ts';
import { initialPricing } from '../apps/api/src/pricing.ts';
test('ZIP tax lookup uses fixed official hosts, caches approximate rates and keeps coordinates out of results', async () => {
  const calls = [];
  const lookup = taxLookupService(async (url) => {
    calls.push(url);
    return Response.json(
      url.includes('zippopotam')
        ? { places: [{ 'state abbreviation': 'CA', latitude: '37.3', longitude: '-121.9' }] }
        : url.includes('census.gov')
          ? {
              result: {
                geographies: {
                  '2020 Census ZIP Code Tabulation Areas': [{ GEOID: '95112' }],
                },
              },
            }
          : { taxRateInfo: [{ rate: 0.09375, jurisdiction: 'TEST REGION' }] },
    );
  });
  const result = await lookup({ zip: '95112' });
  assert.equal(result.percent, 9.375);
  assert.equal(result.approximate, true);
  assert.equal(result.status, 'matched');
  assert.equal(calls.length, 2);
  assert.deepEqual(await lookup({ zip: '95112' }), result);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].startsWith('https://api.zippopotam.us/us/'));
  assert.ok(calls[1].startsWith('https://services.maps.cdtfa.ca.gov/api/'));
  const located = await lookup({ latitude: 37.3, longitude: -121.9 });
  assert.equal(located.approximate, false);
  assert.equal(located.zip, '95112');
  assert.equal(JSON.stringify(located).includes('37.3'), false);
  assert.ok(calls[3].startsWith('https://geocoding.geo.census.gov/geocoder/'));
});
test('ambiguous, unsupported and failed tax lookups never invent a rate', async () => {
  const ambiguous = taxLookupService(async () =>
    Response.json({ taxRateInfo: [{ rate: 0.09 }, { rate: 0.1 }] }),
  );
  assert.equal((await ambiguous({ latitude: 37.3, longitude: -121.9 })).status, 'ambiguous');
  assert.equal((await ambiguous({ latitude: 37.3, longitude: -121.9 })).percent, null);
  const unsupported = taxLookupService(async () =>
    Response.json({ places: [{ 'state abbreviation': 'NY' }] }),
  );
  assert.equal((await unsupported({ zip: '10001' })).status, 'unsupported');
  const failed = taxLookupService(async () => {
    throw Error('private upstream error');
  });
  const result = await failed({ zip: '95112' });
  assert.equal(result.status, 'unavailable');
  assert.equal(result.percent, null);
  assert.equal(JSON.stringify(result).includes('private'), false);
});
test('public location lookup rejects injected URLs, mixed input and invalid coordinates', async () => {
  const app = buildApp({
    store: {},
    verify: async () => {
      throw Error();
    },
    pricing: {
      get: async () => initialPricing(),
      save: async () => {
        throw Error();
      },
    },
    taxLookup: async () => ({
      status: 'matched',
      percent: 9.375,
      source: 'https://services.maps.cdtfa.ca.gov/',
      approximate: true,
    }),
  });
  try {
    for (const payload of [
      { zip: 'https://evil.test' },
      { latitude: 100, longitude: -121 },
      { zip: '95112', latitude: 37, longitude: -121 },
      { zip: '95112', percent: 0 },
    ])
      assert.equal(
        (await app.inject({ method: 'POST', url: '/api/public/tax-location', payload })).statusCode,
        400,
      );
    assert.equal(
      (
        await app.inject({
          method: 'POST',
          url: '/api/public/tax-location',
          payload: { zip: '95112' },
        })
      ).json().percent,
      9.375,
    );
  } finally {
    await app.close();
  }
});
