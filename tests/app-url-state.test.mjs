import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalUrl, parseRoute, safeReturnTo } from '../apps/web/src/routing.ts';
import { readAppUrl, canonicalAppUrl } from '../apps/web/src/app-url-state.ts';
import { dialogUrl } from '../apps/web/src/dialog-url.ts';

test('app view paths replace navigation query state and retain filters/language', () => {
  assert.equal(canonicalUrl('/app/branding/?brand=guide&lang=zh'), '/app/branding/guide/?lang=zh');
  assert.equal(
    canonicalUrl('/app/branding/?cardStyle=halo&cards=approved&lang=en'),
    '/app/branding/cards/halo/?cards=approved&lang=en',
  );
  assert.equal(canonicalUrl('/app/branding/?brand=details'), '/app/branding/info/');
  assert.equal(
    canonicalUrl('/app/access/?section=history&lang=en'),
    '/app/access/history/?lang=en',
  );
  assert.equal(canonicalUrl('/app/access/'), '/app/access/accounts/');
  assert.equal(parseRoute('/app/branding/guide/?lang=zh').kind, 'branding');
  assert.equal(parseRoute('/app/branding/guide/?lang=zh').path, '/app/branding/');
  assert.equal(
    new URLSearchParams(parseRoute('/app/branding/guide/').search).get('brand'),
    'guide',
  );
  assert.equal(parseRoute('/app/branding/unknown/').kind, 'not-found');
});

test('dialog paths round-trip opaque identifiers and safely preserve record context', () => {
  for (const value of [
    'new',
    'true',
    'customer-1:pet-2',
    '{"id":"a/b","mode":"edit"}',
    '.',
    '..',
    '~new',
    '正面',
  ]) {
    const result = dialogUrl(
      '/app/customers/customer-1/?lang=zh&lookup=pet#details',
      'dialog.pet-details',
      value,
    );
    assert.equal(readAppUrl(result).params.get('dialog.pet-details'), value);
    assert.equal(parseRoute(result).customerId, 'customer-1');
    assert.equal(safeReturnTo(result), result);
    assert.equal(canonicalUrl(result), result);
    assert.equal(
      new URL(result, 'https://example.test').searchParams.has('dialog.pet-details'),
      false,
    );
  }
});

test('closing nested dialogs preserves the active app view and unrelated context', () => {
  let url = '/app/branding/assets/?lang=en';
  url = dialogUrl(url, 'dialog.appearance', 'true');
  url = dialogUrl(url, 'dialog.asset-preview', 'carePets');
  assert.equal(readAppUrl(url).params.get('brand'), 'assets');
  url = dialogUrl(url, 'dialog.asset-preview', null);
  assert.equal(readAppUrl(url).params.get('dialog.appearance'), 'true');
  assert.equal(readAppUrl(url).params.has('dialog.asset-preview'), false);
  assert.equal(dialogUrl(url, 'dialog.appearance', null), '/app/branding/assets/?lang=en');
});

test('public dialogs keep existing URLs and malformed app paths do not become records', () => {
  assert.equal(
    dialogUrl('/home/?lang=en', 'dialog.sign-in', 'true'),
    '/home/?lang=en&dialog.sign-in=true',
  );
  assert.equal(parseRoute('/app/calendar/dialogs/booking-add/%ZZ/').kind, 'not-found');
  assert.equal(parseRoute('/app/calendar/dialogs/booking-add/').kind, 'not-found');
  const path = canonicalAppUrl('/app/branding/cards/halo/dialogs/appearance/true/?lang=ko');
  assert.equal(canonicalAppUrl(path), path);
  assert.equal(readAppUrl(path).params.get('cardStyle'), 'halo');
});

test('pricing and balance tabs round-trip through paths with filters and dialogs', () => {
  for (const category of ['boarding', 'package', 'service', 'addon']) {
    const path = '/app/pricing/' + category + '/?lang=zh';
    assert.equal(canonicalUrl('/app/pricing/?category=' + category + '&lang=zh'), path);
    assert.equal(new URLSearchParams(parseRoute(path).search).get('category'), category);
    assert.equal(safeReturnTo(path), path);
    assert.equal(
      dialogUrl(path, 'dialog.price', 'new'),
      '/app/pricing/' + category + '/dialogs/price/new/?lang=zh',
    );
  }
  assert.equal(canonicalUrl('/app/pricing/'), '/app/pricing/boarding/');
  assert.equal(canonicalUrl('/app/balances/'), '/app/balances/current/');
  assert.equal(
    canonicalUrl('/app/balances/?panel=activity&customerId=test&lang=en'),
    '/app/balances/activity/?customerId=test&lang=en',
  );
  assert.equal(
    new URLSearchParams(parseRoute('/app/balances/activity/').search).get('panel'),
    'activity',
  );
  assert.equal(parseRoute('/app/pricing/unknown/').kind, 'not-found');
  assert.equal(parseRoute('/app/balances/unknown/').kind, 'not-found');
});

test('design-system topics and asset groups have stable paths and preserve dialogs', () => {
  for (const [key, section, values] of [
    [
      'guideTopic',
      'guide',
      ['colors', 'typography', 'layout', 'components', 'pages', 'imagery', 'logo', 'print'],
    ],
    ['assetCategory', 'assets', ['site', 'photos', 'illustrations', 'print', 'profile-pictures']],
  ]) {
    for (const value of values) {
      const path = `/app/branding/${section}/${value}/?lang=zh`;
      assert.equal(canonicalUrl(`/app/branding/?brand=${section}&${key}=${value}&lang=zh`), path);
      assert.equal(new URLSearchParams(parseRoute(path).search).get(key), value);
      assert.equal(safeReturnTo(path), path);
      const dialog = dialogUrl(path, 'dialog.brand-asset', 'site:hero');
      assert.equal(readAppUrl(dialog).params.get(key), value);
      assert.equal(dialogUrl(dialog, 'dialog.brand-asset', null), path);
    }
  }
  assert.equal(parseRoute('/app/branding/guide/no-such-topic/').kind, 'not-found');
  assert.equal(parseRoute('/app/branding/assets/no-such-group/').kind, 'not-found');
});
