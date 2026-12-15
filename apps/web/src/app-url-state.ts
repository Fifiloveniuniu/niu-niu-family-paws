import { brandGuideTopics, brandAssetCategories } from './brand-documentation-topics.ts';
const origin = 'https://family-paws.invalid';
const dialogMarker = '/dialogs/';
const dialogKey = /^dialog\.([a-z0-9-]+)$/;

function encodeToken(value: string) {
  const escaped = value === '.' || value === '..' || value.startsWith('~') ? '~' + value : value;
  return encodeURIComponent(escaped);
}
function decodeToken(value: string) {
  const decoded = decodeURIComponent(value);
  return decoded.startsWith('~') ? decoded.slice(1) : decoded;
}

/** Page filters stay in the query; view/dialog context is represented by the path. */
export function readAppUrl(input: string) {
  const url = new URL(input, origin);
  let basePath = url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '') + '/';
  const params = new URLSearchParams();
  if (basePath.startsWith('/app/')) {
    const marker = basePath.indexOf(dialogMarker);
    if (marker !== -1) {
      const parts = basePath
        .slice(marker + dialogMarker.length)
        .split('/')
        .filter(Boolean);
      if (parts.length >= 2 && parts.length % 2 === 0) {
        const dialogs: [string, string][] = [];
        try {
          for (let index = 0; index < parts.length; index += 2) {
            if (!/^[a-z0-9-]+$/.test(parts[index])) throw Error('Invalid dialog path');
            dialogs.push(['dialog.' + parts[index], decodeToken(parts[index + 1])]);
          }
          basePath = basePath.slice(0, marker) + '/';
          for (const [key, value] of dialogs) params.set(key, value);
        } catch {
          // Malformed paths stay unmatched instead of opening the wrong dialog.
        }
      }
    }
    const brand = basePath.match(
      /^\/app\/branding\/(cards|info|assets|guide|discovery|social)\/(?:([a-z0-9-]+)\/)?$/,
    );
    if (
      brand &&
      (brand[1] === 'cards' ||
        !brand[2] ||
        (brand[1] === 'guide' && (brandGuideTopics as readonly string[]).includes(brand[2])) ||
        (brand[1] === 'assets' && (brandAssetCategories as readonly string[]).includes(brand[2])))
    ) {
      basePath = '/app/branding/';
      params.set('brand', brand[1] === 'cards' ? 'card' : brand[1]);
      if (brand[2])
        params.set(
          brand[1] === 'cards'
            ? 'cardStyle'
            : brand[1] === 'guide'
              ? 'guideTopic'
              : 'assetCategory',
          brand[2],
        );
    }
    const pricing = basePath.match(/^\/app\/pricing\/(boarding|package|service|addon)\/$/);
    if (pricing) {
      basePath = '/app/pricing/';
      params.set('category', pricing[1]);
    }
    const balances = basePath.match(/^\/app\/balances\/(current|activity)\/$/);
    if (balances) {
      basePath = '/app/balances/';
      params.set('panel', balances[1] === 'activity' ? 'activity' : 'balances');
    }
    const access = basePath.match(/^\/app\/access\/(accounts|invitations|history)\/$/);
    if (access) {
      basePath = '/app/access/';
      params.set('section', access[1]);
    }
  }
  // Explicit legacy query state wins, allowing existing links to migrate safely.
  for (const [key, value] of url.searchParams) params.set(key, value);
  return { basePath, params, hash: url.hash };
}

export function canonicalAppUrl(input: string) {
  const state = readAppUrl(input);
  let path = state.basePath;
  const params = state.params;
  if (!path.startsWith('/app/')) {
    const query = params.toString();
    return path + (query ? '?' + query : '') + state.hash;
  }
  if (path === '/app/branding/') {
    const requested = params.get('brand');
    const section =
      requested === 'details'
        ? 'info'
        : ['info', 'assets', 'guide', 'discovery', 'social'].includes(requested ?? '')
          ? requested!
          : 'cards';
    path += section + '/';
    const style = params.get('cardStyle');
    if (section === 'cards' && style && /^[a-z0-9-]+$/.test(style)) path += style + '/';
    const topic = params.get('guideTopic');
    const category = params.get('assetCategory');
    if (
      section === 'guide' &&
      topic &&
      topic !== 'overview' &&
      (brandGuideTopics as readonly string[]).includes(topic)
    )
      path += topic + '/';
    if (
      section === 'assets' &&
      category &&
      category !== 'all' &&
      (brandAssetCategories as readonly string[]).includes(category)
    )
      path += category + '/';
    params.delete('guideTopic');
    params.delete('assetCategory');
    params.delete('brand');
    params.delete('cardStyle');
  }
  if (path === '/app/access/') {
    const section = params.get('section');
    path += (section === 'invitations' || section === 'history' ? section : 'accounts') + '/';
    params.delete('section');
  }
  if (path === '/app/pricing/') {
    const category = params.get('category');
    path +=
      (['package', 'service', 'addon'].includes(category ?? '') ? category : 'boarding') + '/';
    params.delete('category');
  }
  if (path === '/app/balances/') {
    path += (params.get('panel') === 'activity' ? 'activity' : 'current') + '/';
    params.delete('panel');
  }
  const dialogs: string[] = [];
  for (const [key, value] of [...params]) {
    const match = key.match(dialogKey);
    if (!match || !value) continue;
    dialogs.push(match[1], encodeToken(value));
    params.delete(key);
  }
  if (dialogs.length) path += 'dialogs/' + dialogs.join('/') + '/';
  const query = params.toString();
  return path + (query ? '?' + query : '') + state.hash;
}
