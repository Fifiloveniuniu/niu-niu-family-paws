import { retryService } from './service-recovery';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { uiText } from './i18n';
import { withLanguage } from './language-url';

export function ErrorArtwork({ code }: { code: 404 | 500 }) {
  return (
    <svg className="error-artwork" viewBox="0 0 480 360" aria-hidden="true" focusable="false">
      <image
        href={`/images/marketing/illustrations/${code === 404 ? 'errorLost' : 'errorTangle'}.webp`}
        x="40"
        y="10"
        width="400"
        height="340"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

export default function MarketingErrorPage({
  code,
  onRetry = retryService,
}: {
  code: 404 | 500;
  onRetry?: () => void;
}) {
  const { i18n } = useTranslation();
  useEffect(() => {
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
  }, []);
  return (
    <section
      className="editorial-page marketing-error-page"
      aria-labelledby="error-title"
      data-error-code={code}
    >
      <div className="error-scene">
        <span className="error-code" aria-hidden="true">
          {code}
        </span>
        <ErrorArtwork code={code} />
      </div>
      <p className="eyebrow">
        {code} · {uiText(code === 404 ? 'ui.errors.notFound' : 'ui.errors.serverError')}
      </p>
      <h1 id="error-title">
        {uiText(code === 404 ? 'ui.errors.lostTitle' : 'ui.errors.tangleTitle')}
      </h1>
      <p className="page-lead">
        {uiText(code === 404 ? 'ui.errors.lostBody' : 'ui.errors.tangleBody')}
      </p>
      <div className="error-actions">
        {code === 500 && (
          <button className="button" type="button" onClick={onRetry}>
            {uiText('ui.errors.tryAgain')}
          </button>
        )}
        <a
          className={code === 404 ? 'button' : 'text-link'}
          href={withLanguage('/home/', i18n.language)}
        >
          {uiText('ui.main.backToHome')}
        </a>
      </div>
      <p className="error-help">
        <a className="text-link" href={withLanguage('/contact/', i18n.language)}>
          {uiText('ui.errors.contact')}
        </a>
      </p>
    </section>
  );
}
