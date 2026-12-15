import PublicDiscovery from './public-discovery';
import { trackPage, trackActivity } from './site-analytics';
import MarketingErrorPage from './marketing-error-page';
import { MarketingDetailIcon } from './marketing-page-artwork';
import MarketingPageHeading from './marketing-page-heading';
import { servicePhotos } from './marketing-photos';
import AnimatedDisclosure from './animated-disclosure';
import marketingTokens from '../../../packages/brand/marketing-tokens.json';
import business from './business-brand';
import { DialogRouteErrors } from './dialog-routing';
import { setAppearanceScope } from './theme-preferences';
import useLanguageUrl from './use-language-url';
import { withLanguage } from './language-url.ts';
import { navigate, routeUrl } from './routing';
import {
  catalogs,
  htmlLanguage,
  localeFor,
  resolveLanguage,
  type Language,
  uiText,
} from './i18n.ts';
import { marketingPreview, previewMessages } from './marketing-preview';
import { PhotoGallery, FamilyStories } from './marketing-galleries';
import MarketingHome from './marketing-home';
import { CareStory, PetCareStories, VisitPreparation } from './marketing-sections';
import useRoute from './use-route';
import {
  scrollMarketingTarget,
  cancelMarketingTransition,
  animateMarketingPageEntry,
} from './marketing-navigation';
import useMarketingMotion from './use-marketing-motion';
import useMarketingHeader from './use-marketing-header';
import { MarketingHeader, MarketingFooter } from './marketing-shell';
import { ServicesPage, PricingPage, ContactPage, SpacesPage, AcademyPage } from './marketing-pages';
import React from 'react';
import ApiConnection from './api-connection';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import './style.css';
import './marketing.css';
import './marketing-system.css';
import './marketing-tokens.css';
import './marketing-consistency.css';
import './marketing-refinement.css';
import './pricing-page.css';
import './marketing-page-heading.css';
import './marketing-navigation-icons.css';
import './marketing-photos.css';
import './marketing-error-page.css';
import './material-theme.css';
import './theme-presets.css';
import './theme-components.css';
import './workflow-layout.css';
const Portal = React.lazy(() => import('./portal'));

void i18n.use(initReactI18next).init({
  resources: Object.fromEntries(
    Object.entries(catalogs).map(([code, resource]) => [
      code,
      {
        translation: {
          ...resource,
          ...(marketingPreview
            ? (previewMessages[code as keyof typeof previewMessages] ?? {})
            : {}),
        },
      },
    ]),
  ),
  lng:
    typeof window === 'undefined'
      ? 'en'
      : resolveLanguage(new URLSearchParams(window.location.search).get('lang')),
  keySeparator: false,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function App({ initialPath = '/' }: { initialPath?: string } = {}) {
  const { t } = useTranslation();
  const chinese = i18n.language === 'zh';
  const route = useRoute(i18n.language, initialPath);
  useLanguageUrl(route);
  const page = route.kind;
  React.useEffect(() => {
    if (page === 'not-found' && route.path !== '/errors/404/') return;
    trackPage(route.path, i18n.language);
  }, [route.path, i18n.language]);
  React.useEffect(() => {
    const click = (event: MouseEvent) => {
      const element = (event.target as Element)?.closest?.('a[href]');
      if (!element) return;
      const href = element.getAttribute('href') ?? '';
      if (/^(tel:|sms:)/.test(href) || href.startsWith('/contact/'))
        void trackActivity('contact_click');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  React.useEffect(() => {
    if (page === 'not-found' && route.path !== '/errors/404/')
      navigate(withLanguage('/errors/404/', i18n.language), true);
  }, [page, route.path, i18n.language]);
  const marketingRoot = React.useRef<HTMLElement>(null);
  const appVisible = route.path.startsWith('/app/') && page !== 'not-found';
  React.useLayoutEffect(() => setAppearanceScope(appVisible), [appVisible]);
  React.useEffect(() => {
    if (!appVisible) return;
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = existing?.content;
    const robots = existing ?? document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    if (!existing) document.head.append(robots);
    return () => {
      if (existing) robots.content = previous!;
      else robots.remove();
    };
  }, [appVisible]);

  useMarketingHeader(!appVisible);
  useMarketingMotion(marketingRoot, route.path, i18n.language);
  const previousDestination = React.useRef(route.path + (route.hash ?? ''));
  React.useEffect(() => () => cancelMarketingTransition(), [route.path]);
  const [visitedApp, setVisitedApp] = React.useState(appVisible);
  React.useEffect(() => {
    if (appVisible) setVisitedApp(true);
  }, [appVisible]);
  React.useEffect(() => {
    document.documentElement.lang = htmlLanguage(i18n.language);
    const names: Record<string, string> = {
      home: uiText('ui.main.home'),
      services: t('services'),
      about: t('approach'),
      faqs: t('questions'),
      pricing: uiText('ui.main.pricing'),
      operations: uiText('ui.operations.title'),
      'identity-access': uiText('ui.identityAccess.title'),
      'admin-pricing': uiText('ui.pricingAdmin.title'),
      branding: uiText('ui.branding.tab'),
      'business-metrics': uiText('ui.metrics.title'),
      contact: t('contact'),
      spaces: uiText('ui.main.ourSpaces'),
      academy: uiText('ui.main.groomingAcademy'),
      calendar: uiText('ui.main.calendar'),
      customers: uiText('ui.main.customers'),
      balances: uiText('ui.main.balances'),
      payments: uiText('ui.payments.title'),
      settings: uiText('ui.main.settings'),
      personal: uiText('ui.main.myProfile'),
      login: uiText('ui.main.signIn'),
      'not-found': uiText('ui.main.pageNotFound'),
      'server-error': uiText('ui.errors.serverError'),
    };
    document.title = names[page] + ' · ' + business.name;
  }, [page, route.path, chinese, t]);
  React.useEffect(() => {
    const destination = route.path + (route.hash ?? '');
    const animated = previousDestination.current !== destination;
    previousDestination.current = destination;
    if (location.hash && !location.hash.startsWith('#/')) {
      const hash = location.hash;
      const frame = requestAnimationFrame(() => scrollMarketingTarget(hash, animated));
      return () => cancelAnimationFrame(frame);
    } else if (!appVisible && animated) animateMarketingPageEntry();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page, route.path, route.hash]);
  const languageScrollVersion = React.useRef(0);
  function setLanguage(lang: Language) {
    const language = resolveLanguage(lang);
    const position = { x: window.scrollX, y: window.scrollY };
    const previousAnchor = document.documentElement.style.overflowAnchor;
    const scrollers = [...document.querySelectorAll<HTMLElement>('*')]
      .filter((node) => node.scrollTop || node.scrollLeft)
      .map((node) => ({ node, top: node.scrollTop, left: node.scrollLeft }));
    const version = ++languageScrollVersion.current;
    const restore = () => {
      if (version !== languageScrollVersion.current || i18n.language !== language) return;
      for (const { node, top, left } of scrollers)
        if (node.isConnected) {
          node.scrollTop = top;
          node.scrollLeft = left;
        }
      window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
    };
    if (navigate(withLanguage(routeUrl(), language, location.origin), true)) {
      document.documentElement.style.overflowAnchor = 'none';
      void i18n.changeLanguage(language).then(() =>
        requestAnimationFrame(() => {
          restore();
          requestAnimationFrame(() => {
            restore();
            void document.fonts.ready.then(() => {
              restore();
              requestAnimationFrame(() => {
                restore();
                document.documentElement.style.overflowAnchor = previousAnchor;
              });
            });
          });
        }),
      );
      try {
        localStorage.setItem('language', language);
      } catch {
        /* optional preference */
      }
    }
  }
  const portal =
    appVisible || visitedApp ? (
      <div hidden={!appVisible} className="app-route-root">
        <React.Suspense
          fallback={
            <main className="portal" role="status">
              {uiText('ui.main.loading')}
            </main>
          }
        >
          <ApiConnection active={appVisible} onLanguageChange={setLanguage}>
            <Portal active={appVisible} onLanguageChange={setLanguage} />
          </ApiConnection>
        </React.Suspense>
      </div>
    ) : null;
  return (
    <>
      <style>{`:root:not([data-ui-style]) { --md-primary: ${marketingTokens.colors.primary}; --md-surface-container-low: ${marketingTokens.colors.cream}; }`}</style>
      <DialogRouteErrors />
      {portal}
      {!appVisible && (
        <>
          <a className="skip" href="#main">
            {t('skip')}
          </a>
          <MarketingHeader page={page} onLanguageChange={setLanguage} />
          <main
            ref={marketingRoot}
            id="main"
            className={'marketing-site' + (page !== 'home' ? ' public-page' : '')}
          >
            {page === 'home' && <MarketingHome />}
            {page === 'services' && <ServicesPage />}
            {page === 'services' && <VisitPreparation />}
            {page === 'services' && <PetCareStories />}
            {page === 'about' && (
              <section data-scroll-scene id="about" className="about">
                <MarketingPageHeading
                  kind="about"
                  eyebrow={uiText('ui.marketingPages.thePersonBehindTheCare')}
                  title={t('approach')}
                  description={t('aboutBody')}
                />
              </section>
            )}
            {page === 'about' && (
              <section
                id="care-in-action"
                className="editorial-page about-care-photo"
                data-scroll-scene
              >
                <div className="founder-introduction">
                  <p className="eyebrow">{uiText('ui.marketingPhotos.founderLabel')}</p>
                  <h2>{uiText('ui.marketingPhotos.meetNiuNiu')}</h2>
                  <p>{uiText('ui.marketingPhotos.founderIntroduction')}</p>
                </div>
                <PhotoGallery
                  photos={servicePhotos('about')}
                  compact
                  heading={uiText('ui.marketingPhotos.meetNiuNiu')}
                  hideHeading
                  galleryId="about-care"
                />
              </section>
            )}
            {page === 'about' && <CareStory />}
            {page === 'about' && <FamilyStories />}
            {page === 'faqs' && (
              <section data-scroll-scene id="faq" className="faq">
                <MarketingPageHeading kind="faq" eyebrow={t('faqLabel')} title={t('questions')} />
                <div>
                  {[
                    { n: 1, href: '/contact/', label: t('contact') },
                    { n: 3, href: '/services/#prepare', label: t('prepareTitle') },
                    {
                      n: 2,
                      href: '/pricing/',
                      label: uiText('ui.marketingShell.pricing'),
                    },
                    {
                      n: 7,
                      href: '/spaces/#locations',
                      label: uiText('ui.marketingShell.ourSpaces'),
                    },
                    {
                      n: 8,
                      href: '/academy/',
                      label: uiText('ui.marketingShell.groomingAcademy'),
                    },
                    { n: 4 },
                  ].map(({ n, href, label }) => (
                    <AnimatedDisclosure
                      data-scroll-object="rise"
                      key={n}
                      summary={
                        <>
                          <MarketingDetailIcon kind="question" />
                          {t('q' + n)}
                        </>
                      }
                    >
                      <p>{t('a' + n)}</p>
                      {href && (
                        <a
                          className="text-link faq-answer-link"
                          href={withLanguage(href, i18n.language)}
                        >
                          {label} <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </AnimatedDisclosure>
                  ))}
                </div>
                <a className="text-link marketing-follow-up" href="/contact/">
                  {t('contact')} <span aria-hidden="true">↗</span>
                </a>
              </section>
            )}
            {page === 'pricing' && <PricingPage />}
            {page === 'contact' && <ContactPage />}
            {page === 'spaces' && <SpacesPage />}
            {page === 'academy' && <AcademyPage />}
            {page === 'not-found' && <MarketingErrorPage code={404} />}
            {page === 'server-error' && <MarketingErrorPage code={500} />}
            <PublicDiscovery path={route.path} language={i18n.language} />
          </main>
          <MarketingFooter />
        </>
      )}
    </>
  );
}
