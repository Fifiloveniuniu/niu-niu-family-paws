import SiteErrorBoundary from './site-error-boundary';
import { initializeAppearance } from './theme-preferences';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './main';
import { canonicalUrl, parseRoute } from './routing';
import { withLanguage, urlLanguage } from './language-url';
import { htmlLanguage, resolveLanguage } from './i18n';
initializeAppearance();
const requested = canonicalUrl(location.href);
const requestedRoute = parseRoute(requested);
const canonical =
  requestedRoute.kind === 'not-found' && requestedRoute.path !== '/errors/404/'
    ? withLanguage('/errors/404/', requestedRoute.language ?? 'en')
    : requested;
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
