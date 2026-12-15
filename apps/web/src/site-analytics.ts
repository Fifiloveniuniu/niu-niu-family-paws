import {
  analyticsPage,
  analyticsAcquisitionSource,
  type AnalyticsEvent,
} from '../../../packages/discovery/analytics';
import { discoveryLocale } from '../../../packages/discovery/model';
import { readPublicDiscovery } from './public-discovery';
let lastPage = '';
let entrySource: AnalyticsEvent['source'] | undefined;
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
  entrySource ??= analyticsAcquisitionSource(location.search, document.referrer, location.origin);
  const config = await readPublicDiscovery();
  if (!config.analyticsEnabled) return;
  const page = analyticsPage(path);
  const payload: AnalyticsEvent = {
    eventId: crypto.randomUUID(),
    page,
    surface: page.startsWith('app-') ? 'app' : 'marketing',
    event,
    language: discoveryLocale(language.startsWith('zh') ? 'zh' : language),
    source: entrySource,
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
