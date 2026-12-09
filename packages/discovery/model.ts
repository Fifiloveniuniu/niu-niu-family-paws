import defaults from './defaults.json' with { type: 'json' };
import business from '../brand/business.json' with { type: 'json' };
export const discoveryPages = [
  'home',
  'services',
  'about',
  'pricing',
  'spaces',
  'academy',
  'faqs',
  'contact',
] as const;
export const discoveryLanguages = ['en', 'zh', 'es', 'tl', 'vi', 'ko'] as const;
export type DiscoveryPage = (typeof discoveryPages)[number];
export type DiscoveryLanguage = (typeof discoveryLanguages)[number];
export type PageDiscovery = { title: string; description: string; answer: string };
export type DiscoveryConfig = {
  version: number;
  updatedAt: string | null;
  canonicalOrigin: string;
  analyticsEnabled: boolean;
  providers: string[];
  pages: Record<DiscoveryPage, Record<DiscoveryLanguage, PageDiscovery>>;
};
export const defaultDiscovery = (): DiscoveryConfig => structuredClone(defaults);
export const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
export const jsonScript = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
export function discoveryLocale(input: string | undefined): DiscoveryLanguage {
  return discoveryLanguages.includes(input as DiscoveryLanguage)
    ? (input as DiscoveryLanguage)
    : 'en';
}
export function discoveryPage(path: string): DiscoveryPage | null {
  const page = path.replace(/^\//, '').split('/')[0] || 'home';
  return discoveryPages.includes(page as DiscoveryPage) ? (page as DiscoveryPage) : null;
}
export const pageUrl = (
  config: DiscoveryConfig,
  page: DiscoveryPage,
  language: DiscoveryLanguage,
) => {
  let origin = defaults.canonicalOrigin;
  try {
    const url = new URL(config.canonicalOrigin);
    if (url.protocol === 'https:' && !url.username && !url.password) origin = url.origin;
  } catch {
    /* incomplete editor input */
  }
  return `${origin}/${page}/?lang=${language}`;
};
export function structuredFacts(
  config: DiscoveryConfig,
  page: DiscoveryPage,
  language: DiscoveryLanguage,
) {
  const content = config.pages[page][language],
    url = pageUrl(config, page, language);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': config.canonicalOrigin + '/#business',
        name: business.legalName,
        url: config.canonicalOrigin + '/home/',
        logo: config.canonicalOrigin + business.logo,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'SMS only',
          telephone: business.contact.phone,
          url: 'sms:' + business.contact.phone,
        },
      },
      {
        '@type': 'WebSite',
        '@id': config.canonicalOrigin + '/#website',
        name: business.name,
        url: config.canonicalOrigin + '/home/',
        publisher: { '@id': config.canonicalOrigin + '/#business' },
      },
      {
        '@type': 'WebPage',
        '@id': url,
        name: content.title,
        description: content.description,
        url,
        inLanguage: language === 'zh' ? 'zh-Hans' : language,
        isPartOf: { '@id': config.canonicalOrigin + '/#website' },
        about: { '@id': config.canonicalOrigin + '/#business' },
        ...(content.answer ? { abstract: content.answer } : {}),
      },
    ],
  };
}
export function answerHtml(
  config: DiscoveryConfig,
  page: DiscoveryPage,
  language: DiscoveryLanguage,
) {
  const answer = config.pages[page][language].answer;
  return answer ? `<p>${escapeHtml(answer)}</p>` : '';
}
export function metadataHtml(
  config: DiscoveryConfig,
  page: DiscoveryPage,
  language: DiscoveryLanguage,
) {
  const content = config.pages[page][language],
    url = pageUrl(config, page, language);
  return (
    `<title>${escapeHtml(content.title)}</title><meta name="description" content="${escapeHtml(content.description)}"/><link rel="canonical" href="${escapeHtml(url)}"/>` +
    discoveryLanguages
      .map(
        (lang) =>
          `<link rel="alternate" hreflang="${lang === 'zh' ? 'zh-Hans' : lang}" href="${escapeHtml(pageUrl(config, page, lang))}"/>`,
      )
      .join('') +
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl(config, page, 'en'))}"/>` +
    `<meta property="og:type" content="website"/><meta property="og:title" content="${escapeHtml(content.title)}"/><meta property="og:description" content="${escapeHtml(content.description)}"/><meta property="og:url" content="${escapeHtml(url)}"/><meta property="og:image" content="${config.canonicalOrigin}${business.logo}"/><meta name="twitter:card" content="summary"/>` +
    `<script type="application/ld+json">${jsonScript(structuredFacts(config, page, language))}</script>`
  );
}
export function applyDiscoveryHtml(
  template: string,
  config: DiscoveryConfig,
  page: DiscoveryPage,
  language: DiscoveryLanguage,
) {
  return template
    .replace(
      /<!--discovery-head-start-->[\s\S]*?<!--discovery-head-end-->/,
      `<!--discovery-head-start-->${metadataHtml(config, page, language)}<!--discovery-head-end-->`,
    )
    .replace(
      /<script id="site-discovery" type="application\/json">[\s\S]*?<\/script>/,
      `<script id="site-discovery" type="application/json">${jsonScript(config)}</script>`,
    )
    .replace(
      /<div id="public-answer-summary"[^>]*>[\s\S]*?<\/div>/,
      `<div id="public-answer-summary" class="public-answer-summary">${answerHtml(config, page, language)}</div>`,
    );
}
export function robotsText(config: DiscoveryConfig) {
  return `User-agent: *\nAllow: /\nDisallow: /app/\nDisallow: /api/\nDisallow: /errors/\nDisallow: /_pages/\nSitemap: ${config.canonicalOrigin}/sitemap.xml\n`;
}
export function sitemapXml(config: DiscoveryConfig) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    discoveryPages
      .flatMap((page) =>
        discoveryLanguages.map(
          (lang) => `<url><loc>${escapeHtml(pageUrl(config, page, lang))}</loc></url>`,
        ),
      )
      .join('') +
    '</urlset>'
  );
}
export function llmsText(config: DiscoveryConfig) {
  return (
    `# ${business.legalName}\n\n${config.pages.home.en.description}\n\n## Public pages\n` +
    discoveryPages
      .map(
        (page) =>
          `- [${config.pages[page].en.title}](${pageUrl(config, page, 'en')}): ${config.pages[page].en.description}${config.pages[page].en.answer ? ' ' + config.pages[page].en.answer : ''}`,
      )
      .join('\n') +
    '\n\nSMS only: ' +
    business.contact.phone +
    '. WeChat: ' +
    business.contact.wechat +
    '. Confirm availability, service area and arrangements directly with the business.\n'
  );
}
