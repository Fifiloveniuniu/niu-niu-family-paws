import { Component, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import MarketingErrorPage from './marketing-error-page';
import { MarketingHeader, MarketingFooter } from './marketing-shell';
import { setAppearanceScope } from './theme-preferences';
import { htmlLanguage, uiText } from './i18n';
import { withLanguage, urlLanguage } from './language-url';
import business from './business-brand';

export function ErrorRecoveryShell({ onRetry }: { onRetry?: () => void }) {
  const { i18n } = useTranslation();
  const active = useRef(false);
  const suspended = useRef<{
    dialogs: HTMLDialogElement[];
    popovers: HTMLElement[];
    title: string;
  } | null>(null);
  useLayoutEffect(() => {
    active.current = true;
    suspended.current ??= {
      dialogs: [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')],
      popovers: [...document.querySelectorAll<HTMLElement>(':popover-open')],
      title: document.title,
    };
    suspended.current.dialogs.forEach((dialog) => {
      if (dialog.open) dialog.close();
    });
    suspended.current.popovers.forEach((popover) => {
      if (popover.matches(':popover-open')) popover.hidePopover();
    });
    return () => {
      active.current = false;
      queueMicrotask(() => {
        if (active.current) return;
        document.title = suspended.current!.title;
        suspended.current!.dialogs.forEach((dialog) => {
          if (dialog.isConnected && !dialog.open) dialog.showModal();
        });
        suspended.current!.popovers.forEach((popover) => {
          if (popover.isConnected && !popover.matches(':popover-open')) popover.showPopover();
        });
      });
    };
  }, []);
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
          <a className="sign-in-link" href={withLanguage('/contact/', i18n.language)}>
            {uiText('contact')}
          </a>
        }
      />
      <main id="main" className="marketing-site public-page">
        <MarketingErrorPage code={500} onRetry={onRetry} />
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
