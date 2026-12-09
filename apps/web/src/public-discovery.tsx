import React from 'react';
import {
  defaultDiscovery,
  discoveryLocale,
  discoveryPage,
  answerHtml,
  metadataHtml,
  type DiscoveryConfig,
} from '../../../packages/discovery/model';
export function initialDiscovery(): DiscoveryConfig {
  if (typeof document !== 'undefined')
    try {
      const value = document.getElementById('site-discovery')?.textContent;
      if (value) return JSON.parse(value);
    } catch {
      /* default public content */
    }
  return defaultDiscovery();
}
let cached: Promise<DiscoveryConfig> | undefined;
let cachedAt = 0;
export function updatePublicDiscovery(config: DiscoveryConfig) {
  cached = Promise.resolve(config);
  cachedAt = Date.now();
  const script = document.getElementById('site-discovery');
  if (script) script.textContent = JSON.stringify(config);
}

export function readPublicDiscovery() {
  if (Date.now() - cachedAt > 30_000) cached = undefined;
  if (!cached) cachedAt = Date.now();
  return (cached ??= fetch('/api/public/discovery', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw Error('Discovery unavailable');
      return response.json() as Promise<DiscoveryConfig>;
    })
    .catch(() => {
      cached = undefined;
      return initialDiscovery();
    }));
}
export default function PublicDiscovery({ path, language }: { path: string; language: string }) {
  const [config, setConfig] = React.useState(initialDiscovery);
  const page = discoveryPage(path),
    lang = discoveryLocale(language);
  React.useEffect(() => {
    let active = true;
    void readPublicDiscovery().then((value) => {
      if (active) setConfig(value);
    });
    return () => {
      active = false;
    };
  }, [path, language]);
  React.useEffect(() => {
    if (!page) return;
    document.head
      .querySelectorAll(
        'title,meta[name="description"],link[rel="canonical"],link[rel="alternate"][hreflang],meta[property^="og:"],meta[name="twitter:card"],script[type="application/ld+json"]',
      )
      .forEach((node) => node.remove());
    const template = document.createElement('template');
    template.innerHTML = metadataHtml(config, page, lang);
    document.head.append(template.content);
  }, [config, page, lang]);
  return (
    <div
      id="public-answer-summary"
      className="public-answer-summary"
      dangerouslySetInnerHTML={{ __html: page ? answerHtml(config, page, lang) : '' }}
    />
  );
}
