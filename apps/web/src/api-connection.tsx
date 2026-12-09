import { ErrorRecoveryShell } from './site-error-boundary';
import { setAppearanceScope } from './theme-preferences';
import { type Language, uiText } from './i18n.ts';
import React from 'react';

export { checkApiConnection } from './service-health';
import { checkApiConnection } from './service-health';

export default function ApiConnection({
  active,
  onLanguageChange,
  children,
}: {
  active: boolean;
  onLanguageChange: (language: Language) => void;
  children: React.ReactNode;
}) {
  const [status, setStatus] = React.useState<'checking' | 'ready' | 'offline'>('checking');
  const [connectedOnce, setConnectedOnce] = React.useState(false);
  const [failedOnce, setFailedOnce] = React.useState(false);
  const [retry, setRetry] = React.useState(0);
  React.useEffect(() => {
    const unavailable = () => {
      setFailedOnce(true);
      setStatus('offline');
    };
    window.addEventListener('family-paws:service-unavailable', unavailable);
    return () => window.removeEventListener('family-paws:service-unavailable', unavailable);
  }, []);
  React.useEffect(() => {
    if (active && status === 'ready') setAppearanceScope(true);
  }, [active, status]);
  React.useEffect(() => {
    if (!active) return;
    let disposed = false;
    let pending = false;
    let controller: AbortController | undefined;
    async function check() {
      if (pending) return;
      pending = true;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 8000);
      try {
        await checkApiConnection(controller.signal);
        if (!disposed) {
          setStatus('ready');
          setConnectedOnce(true);
        }
      } catch {
        if (!disposed) {
          setFailedOnce(true);
          setStatus('offline');
        }
      } finally {
        clearTimeout(timeout);
        pending = false;
      }
    }
    void check();
    const timer = window.setInterval(() => void check(), 15000);
    const resume = () => void check();
    window.addEventListener('online', resume);
    window.addEventListener('focus', resume);
    return () => {
      disposed = true;
      clearInterval(timer);
      controller?.abort();
      window.removeEventListener('online', resume);
      window.removeEventListener('focus', resume);
    };
  }, [active, retry]);
  return (
    <>
      {(status === 'offline' || (status === 'checking' && failedOnce)) && (
        <ErrorRecoveryShell
          onRetry={() => {
            setStatus('checking');
            setRetry((value) => value + 1);
          }}
        />
      )}
      {status === 'checking' && !failedOnce && (
        <main className="marketing-site public-page">
          <section className="editorial-page">
            <p role="status">{uiText('ui.apiConnection.connecting')}</p>
          </section>
        </main>
      )}
      {connectedOnce && <div hidden={status !== 'ready'}>{children}</div>}
    </>
  );
}
