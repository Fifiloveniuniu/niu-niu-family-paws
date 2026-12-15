export const analyticsPages = [
  'home',
  'services',
  'about',
  'pricing',
  'spaces',
  'academy',
  'faqs',
  'contact',
  'error404',
  'error500',
  'app-calendar',
  'app-metrics',
  'app-customers',
  'app-balances',
  'app-payments',
  'app-pricing',
  'app-branding',
  'app-access',
  'app-settings',
  'app-profile',
  'app-sign-in',
  'app-other',
] as const;
export const analyticsEvents = [
  'page_view',
  'contact_click',
  'estimate_open',
  'sign_in_start',
  'card_download',
] as const;
export const analyticsSources = [
  'direct',
  'google',
  'bing',
  'chatgpt',
  'claude',
  'pinterest',
  'facebook',
  'instagram',
  'youtube',
  'x',
  'tiktok',
  'rednote',
  'email',
  'other',
] as const;
export type AnalyticsEvent = {
  eventId: string;
  surface: 'marketing' | 'app';
  page: (typeof analyticsPages)[number];
  event: (typeof analyticsEvents)[number];
  language: 'en' | 'zh' | 'es' | 'tl' | 'vi' | 'ko';
  source: (typeof analyticsSources)[number];
};
export type AnalyticsRow = Omit<AnalyticsEvent, 'eventId'> & { day: string; count: number };
export type AnalyticsReport = {
  from: string;
  through: string;
  rows: AnalyticsRow[];
  enabled: boolean;
  retentionDays: number;
};
export function analyticsPage(path: string): AnalyticsEvent['page'] {
  const segment = path.split('/').filter(Boolean);
  if (segment[0] === 'errors') return segment[1] === '404' ? 'error404' : 'error500';
  if (segment[0] === 'app') {
    const key = segment[1] === 'account' ? 'app-profile' : 'app-' + (segment[1] || 'calendar');
    return analyticsPages.includes(key as AnalyticsEvent['page'])
      ? (key as AnalyticsEvent['page'])
      : 'app-other';
  }
  return !segment[0]?.startsWith('app-') &&
    analyticsPages.includes(segment[0] as AnalyticsEvent['page'])
    ? (segment[0] as AnalyticsEvent['page'])
    : segment.length
      ? 'error404'
      : 'home';
}
export function analyticsSource(referrer: string): AnalyticsEvent['source'] {
  try {
    const host = new URL(referrer).hostname;
    if (/(^|\.)facebook\.com$/.test(host)) return 'facebook';
    if (/(^|\.)instagram\.com$/.test(host)) return 'instagram';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube';
    if (/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host)) return 'x';
    if (/(^|\.)tiktok\.com$/.test(host)) return 'tiktok';
    if (/(^|\.)(rednote\.com|xiaohongshu\.com|xhslink\.com)$/.test(host)) return 'rednote';
    if (/(^|\.)google\.(com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host)) return 'google';
    if (/(^|\.)bing\.com$/.test(host)) return 'bing';
    if (/(^|\.)(chatgpt\.com|chat\.openai\.com)$/.test(host)) return 'chatgpt';
    if (/(^|\.)claude\.ai$/.test(host)) return 'claude';
    if (/(^|\.)pinterest\.(com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host))
      return 'pinterest';
    return 'other';
  } catch {
    return 'direct';
  }
}

/** Resolve first entry to a fixed category without retaining raw query values or referrer URLs. */
export function analyticsAcquisitionSource(
  search: string,
  referrer: string,
  origin: string,
): AnalyticsEvent['source'] {
  const campaign = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  if (campaign === 'fb' || campaign === 'meta') return 'facebook';
  if (campaign === 'ig') return 'instagram';
  if (campaign === 'twitter') return 'x';
  if (campaign === 'xiaohongshu' || campaign === 'xhs' || campaign === '小红书') return 'rednote';
  const source = analyticsSources.find(
    (source) => source !== 'direct' && source !== 'other' && source === campaign,
  );
  if (source) return source;
  try {
    if (new URL(referrer).origin === origin) return 'direct';
  } catch {
    return 'direct';
  }
  return analyticsSource(referrer);
}
