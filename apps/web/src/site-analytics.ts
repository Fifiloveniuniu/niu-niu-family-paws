import {
  analyticsPage,
  analyticsSource,
  type AnalyticsEvent,
} from '../../../packages/discovery/analytics';
import { discoveryLocale } from '../../../packages/discovery/model';
import { readPublicDiscovery } from './public-discovery';
let lastPage = '';
export async function trackActivity(
  event: AnalyticsEvent['event'],
  path = location.pathname,
  language = document.documentElement.lang,
) {
  if (
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
  )
    return;
  const config = await readPublicDiscovery();
  if (!config.analyticsEnabled) return;
  const page = analyticsPage(path);
  let source = analyticsSource(document.referrer);
  try {
    if (new URL(document.referrer).origin === location.origin) source = 'direct';
  } catch {
    /* direct */
  }
  const payload: AnalyticsEvent = {
    eventId: crypto.randomUUID(),
    page,
    surface: path.startsWith('/app/') ? 'app' : 'marketing',
    event,
    language: discoveryLocale(language.startsWith('zh') ? 'zh' : language),
    source,
  };
  void fetch('/api/public/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    /* analytics must never interrupt care workflows */
  });
}
export function trackPage(path: string, language: string) {
  const key = path + ':' + language;
  if (key === lastPage) return;
  lastPage = key;
  void trackActivity('page_view', path, language);
}
