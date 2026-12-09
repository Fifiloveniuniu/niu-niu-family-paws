import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { discoveryStore } from '../apps/api/src/discovery.ts';
import { analyticsStore } from '../apps/api/src/site-analytics.ts';
import { defaultDiscovery } from '../packages/discovery/model.ts';
import { buildApp } from '../apps/api/src/app.ts';
if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8085')
  throw Error('Requires isolated demo Firestore emulator');
test('real Firestore discovery is versioned, actor-bound, retry safe and rendered into crawler-visible HTML', async (t) => {
  const fixture = initializeApp(
    { projectId: 'demo-discovery-' + Date.now() },
    'discovery-integration',
  );
  const db = getFirestore(fixture);
  t.after(async () => {
    for (const name of [
      'businessSettings',
      'discoveryOperations',
      'siteAnalytics',
      'siteAnalyticsReceipts',
    ])
      await db.recursiveDelete(db.collection(name));
    await deleteApp(fixture);
  });
  const store = discoveryStore(db);
  const config = defaultDiscovery();
  config.pages.home.zh.title = '测试搜索标题';
  config.pages.home.zh.answer = '经确认的测试摘要。';
  const write = { version: 0, operationId: randomUUID(), config };
  const first = await store.save(write, 'administrator');
  const again = await store.save(write, 'administrator');
  assert.deepEqual(again, first);
  assert.equal(first.version, 1);
  await assert.rejects(() => store.save(write, 'another-administrator'));
  await assert.rejects(() => store.save({ ...write, operationId: randomUUID() }, 'administrator'));
  const analytics = analyticsStore(db);
  const event = {
    eventId: randomUUID(),
    surface: 'marketing',
    page: 'home',
    event: 'page_view',
    language: 'zh',
    source: 'direct',
  };
  await Promise.all([analytics.record(event), analytics.record(event)]);
  const day = new Date().toISOString().slice(0, 10);
  const rows = await analytics.read(day, day);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].count, 1);
  assert.ok(!('eventId' in rows[0]));
  const app = buildApp({
    store: {},
    verify: async () => ({ uid: 'test', admin: true, email_verified: true }),
    discovery: store,
    analytics,
    publicHtmlRoot: process.cwd() + '/dist/_pages',
  });
  t.after(() => app.close());
  const response = await app.inject({ url: '/home/?lang=zh' });
  assert.equal(response.statusCode, 200);
  assert.ok(response.body.includes('<title>测试搜索标题</title>'));
  assert.ok(response.body.includes('<p>经确认的测试摘要。</p>'));
  assert.ok(response.body.includes('lang="zh-Hans"'));
  assert.ok(!response.body.includes('私密客户'));
  assert.ok(response.body.includes('site-discovery'));
});
