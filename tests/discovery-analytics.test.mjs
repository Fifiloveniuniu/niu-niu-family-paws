import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { buildApp } from '../apps/api/src/app.ts';
import {
  defaultDiscovery,
  applyDiscoveryHtml,
  structuredFacts,
  metadataHtml,
  robotsText,
  sitemapXml,
  llmsText,
} from '../packages/discovery/model.ts';
import { validDiscovery } from '../apps/api/src/discovery.ts';
import {
  analyticsAcquisitionSource,
  analyticsPage,
  analyticsSource,
} from '../packages/discovery/analytics.ts';
function fixture() {
  let config = defaultDiscovery(),
    events = [];
  const app = buildApp({
    store: {},
    verify: async (token) => ({
      uid: token,
      admin: token === 'admin',
      google: true,
      email_verified: token !== 'unverified',
    }),
    discovery: {
      read: async () => config,
      save: async (input) => (config = { ...input.config, version: config.version + 1 }),
    },
    analytics: {
      record: async (event) => events.push(event),
      read: async () =>
        events.map((event) => ({ ...event, day: new Date().toISOString().slice(0, 10), count: 1 })),
    },
  });
  return { app, getEvents: () => events };
}
test('discovery settings require verified administrators and reject invalid origins, markup breakout and injected fields', async (t) => {
  const { app } = fixture();
  t.after(() => app.close());
  for (const token of ['customer', 'employee', 'unverified'])
    assert.equal(
      (
        await app.inject({
          url: '/api/settings/discovery',
          headers: { authorization: 'Bearer ' + token },
        })
      ).statusCode,
      403,
    );
  assert.equal((await app.inject({ url: '/api/settings/discovery' })).statusCode, 401);
  const config = defaultDiscovery();
  assert.ok(validDiscovery(config));
  config.canonicalOrigin = 'javascript:alert(1)';
  assert.equal(validDiscovery(config), false);
  config.canonicalOrigin = 'https://example.test/path';
  assert.equal(validDiscovery(config), false);
  config.canonicalOrigin = 'https://example.test';
  config.pages.home.en.title = '</title><script>alert(1)</script>';
  assert.ok(validDiscovery(config));
  const html = metadataHtml(config, 'home', 'en');
  assert.ok(!html.includes('<script>alert'));
  assert.ok(html.includes('&lt;/title&gt;'));
  for (const extra of [{ actor: 'spoof' }, { config: { ...config, admin: true } }]) {
    const r = await app.inject({
      method: 'PUT',
      url: '/api/settings/discovery',
      headers: { authorization: 'Bearer admin' },
      payload: { version: 0, operationId: randomUUID(), config, ...extra },
    });
    assert.equal(r.statusCode, 400);
  }
  assert.equal(
    (
      await app.inject({
        method: 'PUT',
        url: '/api/settings/discovery',
        headers: { authorization: 'Bearer admin' },
        payload: { version: 0, operationId: randomUUID(), config },
      })
    ).statusCode,
    200,
  );
});
test('public discovery output is escaped, multilingual and never invents local-business address or rankings', () => {
  const c = defaultDiscovery();
  c.pages.home.zh.answer = '</script><script>bad()</script>';
  const template =
    '<!--discovery-head-start--><!--discovery-head-end--><script id="site-discovery" type="application/json"></script><div id="public-answer-summary" class="public-answer-summary"></div>';
  const html = applyDiscoveryHtml(template, c, 'home', 'zh');
  assert.ok(!html.includes('<script>bad()'));
  assert.ok(html.includes('hreflang="zh-Hans"'));
  assert.ok(html.includes('lang=zh'));
  assert.ok(html.includes('&lt;/script&gt;'));
  const facts = JSON.stringify(structuredFacts(c, 'home', 'en'));
  assert.ok(!facts.includes('aggregateRating'));
  assert.ok(!facts.includes('address'));
  assert.ok(robotsText(c).includes('Disallow: /app/'));
  assert.equal((sitemapXml(c).match(/<url>/g) || []).length, 48);
  assert.ok(llmsText(c).includes('Confirm availability'));
});
test('analytics accepts only bounded nonidentifying dimensions, respects disable and protects reports', async (t) => {
  const { app, getEvents } = fixture();
  t.after(() => app.close());
  const event = {
    eventId: randomUUID(),
    surface: 'marketing',
    page: 'home',
    event: 'page_view',
    language: 'en',
    source: 'google',
  };
  assert.equal(
    (await app.inject({ method: 'POST', url: '/api/public/analytics', payload: event })).statusCode,
    204,
  );
  for (const payload of [
    { ...event, page: '/app/customers/private-id/' },
    { ...event, email: 'private@example.test' },
    { ...event, surface: 'app' },
    { ...event, source: 'https://secret.test/?token=private' },
  ])
    assert.equal(
      (await app.inject({ method: 'POST', url: '/api/public/analytics', payload })).statusCode,
      400,
    );
  assert.equal(getEvents().length, 1);
  const day = new Date().toISOString().slice(0, 10);
  assert.equal(
    (
      await app.inject({
        url: `/api/site-analytics?from=${day}&through=${day}`,
        headers: { authorization: 'Bearer customer' },
      })
    ).statusCode,
    403,
  );
  assert.equal(
    (
      await app.inject({
        url: `/api/site-analytics?from=${day}&through=${day}`,
        headers: { authorization: 'Bearer admin' },
      })
    ).statusCode,
    200,
  );
  const config = defaultDiscovery();
  config.analyticsEnabled = false;
  await app.inject({
    method: 'PUT',
    url: '/api/settings/discovery',
    headers: { authorization: 'Bearer admin' },
    payload: { version: 0, operationId: randomUUID(), config },
  });
  await app.inject({
    method: 'POST',
    url: '/api/public/analytics',
    payload: { ...event, eventId: randomUUID() },
  });
  assert.equal(getEvents().length, 1);
  assert.equal(analyticsPage('/app/customers/private-id/dialogs/pet/secret/'), 'app-customers');
  assert.equal(analyticsPage('/app'), 'app-calendar');
  assert.equal(analyticsPage('/app/payments/'), 'app-payments');
  assert.equal(analyticsPage('/app/settings/cancellation/'), 'app-settings');
  assert.equal(analyticsPage('/missing/'), 'error404');
  assert.equal(analyticsSource('https://chatgpt.com/?private=not-recorded'), 'chatgpt');
  assert.equal(analyticsSource('https://google.com.attacker.test/'), 'other');
});

test('acquisition uses recognized UTM sources and never returns raw campaign data', () => {
  const origin = 'https://family-paws.example';
  for (const [tag, source] of [
    ['youtube', 'youtube'],
    ['twitter', 'x'],
    ['tiktok', 'tiktok'],
    ['xiaohongshu', 'rednote'],
  ]) {
    assert.equal(analyticsAcquisitionSource('?utm_source=' + tag, '', origin), source);
  }
  assert.equal(
    analyticsAcquisitionSource('?utm_source=IG&utm_campaign=private-data', '', origin),
    'instagram',
  );
  assert.equal(
    analyticsAcquisitionSource(
      '?utm_source=someone%40example.test',
      'https://www.google.com/search?q=private',
      origin,
    ),
    'google',
  );
  assert.equal(analyticsAcquisitionSource('', origin + '/pricing/', origin), 'direct');
  assert.equal(
    analyticsAcquisitionSource('', 'https://l.facebook.com/path?q=private', origin),
    'facebook',
  );
});
