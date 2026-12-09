import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../packages/pricing/reference-holidays.json' with { type: 'json' };
import { buildApp } from '../apps/api/src/app.ts';
import { holidayCatalogStore } from '../apps/api/src/holiday-catalog.ts';
test('reference catalogs group verified festival dates by country and religion', () => {
  for (const catalog of data.catalogs) {
    assert.deepEqual(
      catalog.groups.map((g) => g.country ?? g.religion),
      ['US', 'CN', 'IN', 'KR', 'VN', 'MX', 'jewish'],
    );
    for (const group of catalog.groups) {
      assert.ok(group.sources.every((url) => url.startsWith('https://')));
      for (const entry of group.entries)
        assert.match(entry.date, new RegExp('^' + catalog.year + '-\\d{2}-\\d{2}$'));
    }
  }
  const dates = (year, country) =>
    Object.fromEntries(
      data.catalogs
        .find((c) => c.year === year)
        .groups.find((g) => g.country === country)
        .entries.map((e) => [e.key, e.date]),
    );
  assert.equal(dates(2026, 'CN').springFestival, '2026-02-17');
  assert.equal(dates(2026, 'CN').dragonBoat, '2026-06-19');
  assert.equal(dates(2026, 'CN').midAutumn, '2026-09-25');
  assert.equal(dates(2027, 'IN').holi, '2027-03-23');
  assert.equal(dates(2027, 'IN').dussehra, '2027-10-09');
  assert.equal(dates(2027, 'IN').diwali, '2027-10-29');
  assert.equal(dates(2026, 'US').independence, '2026-07-04');
  assert.equal(dates(2026, 'KR').seollal, '2026-02-18');
  assert.equal(dates(2026, 'VN').tet, '2026-02-17');
  assert.equal(dates(2026, 'VN').hungKings, '2026-04-26');
  assert.equal(dates(2026, 'MX').mexicoConstitution, '2026-02-05');
  assert.equal(dates(2026, 'MX').juarez, '2026-03-21');
  assert.equal(dates(2026, 'MX').mexicoRevolution, '2026-11-20');
  const jewish = data.catalogs
    .find((c) => c.year === 2026)
    .groups.find((g) => g.religion === 'jewish');
  assert.equal(jewish.entries.find((e) => e.key === 'jewishPurim').date, '2026-03-03');
  assert.deepEqual(
    jewish.entries.filter((e) => e.key === 'jewishChanukah').map((e) => e.date),
    Array.from({ length: 8 }, (_, i) => `2026-12-${String(i + 5).padStart(2, '0')}`),
  );
  assert.ok(jewish.sources.every((url) => url.startsWith('https://www.hebcal.com/')));
  assert.equal(
    data.catalogs.find((c) => c.year === 2028).groups.find((g) => g.country === 'IN').complete,
    false,
  );
});
test('stored holiday groups stay intact while bundled calendars appear without selecting dates', async () => {
  const store = holidayCatalogStore({
    doc: (path) => ({
      get: async () =>
        path.endsWith('/2026')
          ? {
              exists: true,
              data: () => ({
                groups: [{ country: 'US', complete: true, entries: [], sources: [] }],
              }),
            }
          : { exists: true, data: () => ({ years: [2026] }) },
    }),
  });
  const catalog = await store.read(2026);
  assert.deepEqual(
    catalog.groups.map((group) => group.country ?? group.religion),
    ['US', 'CN', 'IN', 'KR', 'VN', 'MX', 'jewish'],
  );
  assert.deepEqual(catalog.groups[0].entries, []);
  assert.equal(
    catalog.groups.find((group) => group.country === 'VN').entries[0].date,
    '2026-01-01',
  );
});
test('public holiday reference reads require a bounded explicit year and never write pricing settings', async (t) => {
  let calls = 0;
  const app = buildApp({
    verify: async () => ({ uid: 'unused' }),
    store: {},
    holidayCatalog: {
      read: async (year) => {
        calls++;
        return { year, groups: [], years: [], available: false };
      },
    },
  });
  t.after(() => app.close());
  assert.equal(
    (await app.inject({ url: '/api/public/holiday-presets?year=2026' })).json().year,
    2026,
  );
  for (const query of ['', '?year=26', '?year=2026&apply=true'])
    assert.equal(
      (await app.inject({ url: '/api/public/holiday-presets' + query })).statusCode,
      400,
    );
  assert.equal(calls, 1);
});
