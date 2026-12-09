import { Component, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import MarketingErrorPage from './marketing-error-page';
import { MarketingHeader, MarketingFooter } from './marketing-shell';
import { setAppearanceScope } from './theme-preferences';
import { htmlLanguage, uiText } from './i18n';
import { withLanguage, urlLanguage } from './language-url';
import business from './business-brand';

function ErrorRecoveryShell() {
  const { i18n } = useTranslation();
  useLayoutEffect(() => {
    const language = urlLanguage(location.href);
    if (language && language !== i18n.language) void i18n.changeLanguage(language);
  }, [i18n]);
  useEffect(() => {
    setAppearanceScope(false);
    document.documentElement.lang = htmlLanguage(i18n.language);
    document.title = uiText('ui.errors.serverError') + ' · ' + business.name;
    window.scrollTo(0, 0);
  }, [i18n.language]);
  return (
    <>
      <a className="skip" href="#main">
        {uiText('skip')}
      </a>
      <MarketingHeader
        page="server-error"
        showNavigation={false}
        onLanguageChange={(language) => {
          history.replaceState(
            history.state,
            '',
            withLanguage(location.pathname + location.search + location.hash, language),
          );
          void i18n.changeLanguage(language);
        }}
        account={
          <a className="button" href={withLanguage('/contact/', i18n.language)}>
            {uiText('contact')}
          </a>
        }
      />
      <main id="main" className="marketing-site public-page">
        <MarketingErrorPage code={500} />
      </main>
      <MarketingFooter />
    </>
  );
}

/** Render failures keep their URL so retry reloads the original destination. */
export default class SiteErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    console.error('The page could not be rendered.');
  }
  render() {
    return this.state.failed ? <ErrorRecoveryShell /> : this.props.children;
  }
}
