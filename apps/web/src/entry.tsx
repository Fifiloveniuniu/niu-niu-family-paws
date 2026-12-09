import SiteErrorBoundary from './site-error-boundary';
import { initializeAppearance } from './theme-preferences';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './main';
import { canonicalUrl } from './routing';
import { urlLanguage } from './language-url';
import { htmlLanguage, resolveLanguage } from './i18n';
initializeAppearance();
const canonical = canonicalUrl(location.href);
if (canonical !== location.pathname + location.search + location.hash)
  history.replaceState(history.state, '', canonical);
const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <SiteErrorBoundary>
      <App />
    </SiteErrorBoundary>
  </React.StrictMode>
);
if (
  root.hasChildNodes() &&
  root.dataset.page === location.pathname &&
  document.documentElement.lang === htmlLanguage(resolveLanguage(urlLanguage(location.href)))
)
  hydrateRoot(root, app);
else {
  root.replaceChildren();
  createRoot(root).render(app);
}
