import UnsavedChanges, { confirmDiscardChanges, markFormSaved } from './unsaved-changes';
import { updatePublicDiscovery } from './public-discovery';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { apiJson, ApiError } from './api-client';
import {
  defaultDiscovery,
  discoveryPages,
  discoveryLanguages,
  pageUrl,
  structuredFacts,
  type DiscoveryConfig,
  type DiscoveryPage,
  type DiscoveryLanguage,
} from '../../../packages/discovery/model';
import { uiText, supportedLanguages } from './i18n';
import Button from './button';
import CustomSelect from './custom-select';
import Modal from './modal';
import './discovery-admin.css';
const text = (key: string) => uiText('ui.discovery.' + key);
export default function DiscoveryAdmin() {
  const { i18n } = useTranslation();
  const [config, setConfig] = React.useState<DiscoveryConfig | null>(null),
    [error, setError] = React.useState(''),
    [page, setPage] = React.useState<DiscoveryPage>('home'),
    [language, setLanguage] = React.useState<DiscoveryLanguage>(
      discoveryLanguages.includes(i18n.language as DiscoveryLanguage)
        ? (i18n.language as DiscoveryLanguage)
        : 'en',
    ),
    [provider, setProvider] = React.useState('Google'),
    [draft, setDraft] = React.useState<DiscoveryConfig | null>(null),
    [busy, setBusy] = React.useState(false),
    [revision, setRevision] = React.useState(0);
  const [providerText, setProviderText] = React.useState('');
  const form = React.useRef<HTMLFormElement>(null);
  const dirty =
    !!draft &&
    (JSON.stringify(draft) !== JSON.stringify(config) ||
      providerText !== config?.providers.join(', '));
  const pending = React.useRef<
    { version: number; operationId: string; config: DiscoveryConfig } | undefined
  >(undefined);
  React.useEffect(() => {
    const abort = new AbortController();
    void apiJson<DiscoveryConfig>('/settings/discovery', { signal: abort.signal })
      .then((value) => {
        setConfig(value);
        setError('');
      })
      .catch(() => {
        if (!abort.signal.aborted) setError('error');
      });
    return () => abort.abort();
  }, [revision]);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError('');
    pending.current ??= {
      version: draft.version,
      operationId: crypto.randomUUID(),
      config: {
        ...structuredClone(draft),
        canonicalOrigin: draft.canonicalOrigin.trim().replace(/\/+$/, ''),
        providers: providerText
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      },
    };
    try {
      const saved = await apiJson<DiscoveryConfig>('/settings/discovery', {
        method: 'PUT',
        body: pending.current,
      });
      markFormSaved(form.current);
      setConfig(saved);
      updatePublicDiscovery(saved);
      setDraft(null);
      pending.current = undefined;
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 409 ? 'conflict' : 'error');
    } finally {
      setBusy(false);
    }
  }
  const value = draft ?? config ?? defaultDiscovery(),
    content = value.pages[page][language];
  const update = (key: 'title' | 'description' | 'answer', input: string) =>
    setDraft((previous) =>
      previous
        ? {
            ...previous,
            pages: {
              ...previous.pages,
              [page]: {
                ...previous.pages[page],
                [language]: { ...previous.pages[page][language], [key]: input },
              },
            },
          }
        : previous,
    );
  return (
    <section className="discovery-admin" aria-label={text('title')}>
      <div className="business-section-heading">
        <div>
          <h2>{text('title')}</h2>
          <p>{text('intro')}</p>
        </div>
        <Button
          disabled={!config || busy}
          onClick={() => {
            pending.current = undefined;
            setProviderText(config!.providers.join(', '));
            setDraft(structuredClone(config!));
            setError('');
          }}
        >
          {text('edit')}
        </Button>
      </div>
      {error && !draft && (
        <div role="alert">
          <p>{text(error)}</p>
          <Button variant="secondary" onClick={() => setRevision((v) => v + 1)}>
            {text('reload')}
          </Button>
        </div>
      )}
      {!config && !error && <p role="status">{text('loading')}</p>}
      <div className="discovery-selectors">
        <label>
          {text('page')}
          <CustomSelect value={page} onChange={(e) => setPage(e.target.value as DiscoveryPage)}>
            {discoveryPages.map((p) => (
              <option key={p} value={p}>
                {value.pages[p][language].title.split(' · ')[0]}
              </option>
            ))}
          </CustomSelect>
        </label>
        <label>
          {text('language')}
          <CustomSelect
            value={language}
            onChange={(e) => setLanguage(e.target.value as DiscoveryLanguage)}
          >
            {discoveryLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {supportedLanguages.find((item) => item.code === lang)?.name}
              </option>
            ))}
          </CustomSelect>
        </label>
        <label>
          {text('preview')}
          <CustomSelect value={provider} onChange={(e) => setProvider(e.target.value)}>
            {[...new Set(['Google', ...value.providers])].map((name, index) => (
              <option key={name + index} value={name}>
                {name}
              </option>
            ))}
          </CustomSelect>
        </label>
      </div>
      <p className="business-metrics-note">{text('previewNote')}</p>
      <article
        className={'discovery-result ' + (provider === 'Google' ? 'google-result' : 'ai-result')}
        aria-label={provider + ' ' + text('preview')}
      >
        <div className="discovery-result-brand">
          {provider === 'Google' ? 'Niu Niu Family Paws' : provider}
        </div>
        {provider === 'Google' ? (
          <>
            <div className="discovery-result-url">{pageUrl(value, page, language)}</div>
            <h3>{content.title}</h3>
            <p>{content.description}</p>
          </>
        ) : (
          <>
            <h3>{content.title.split(' · ')[0]}</h3>
            <p>{content.answer || content.description}</p>
            <a href={pageUrl(value, page, language)} target="_blank" rel="noreferrer">
              {text('source')} · Niu Niu Family Paws
            </a>
          </>
        )}
      </article>
      <details className="discovery-facts">
        <summary>{text('facts')}</summary>
        <pre>{JSON.stringify(structuredFacts(value, page, language), null, 2)}</pre>
      </details>
      <p className="business-metrics-note">{text('liveNote')}</p>
      {draft && (
        <Modal
          title={text('edit')}
          onClose={() => {
            if (!busy && confirmDiscardChanges(i18n.language, form.current)) {
              setDraft(null);
              pending.current = undefined;
            }
          }}
          disabled={busy}
          className="discovery-dialog"
        >
          <form ref={form} onSubmit={save} className="discovery-form">
            <UnsavedChanges active={dirty || busy || !!pending.current} />
            <p>
              {value.pages[page][language].title} · {language}
            </p>
            <label>
              {text('titleField')}
              <input
                maxLength={120}
                required
                value={content.title}
                disabled={busy || !!pending.current}
                onChange={(e) => update('title', e.target.value)}
              />
            </label>
            <label>
              {text('description')}
              <textarea
                maxLength={500}
                required
                rows={3}
                value={content.description}
                disabled={busy || !!pending.current}
                onChange={(e) => update('description', e.target.value)}
              />
            </label>
            <label>
              {text('answer')}
              <textarea
                maxLength={1200}
                rows={4}
                value={content.answer}
                disabled={busy || !!pending.current}
                onChange={(e) => update('answer', e.target.value)}
              />
            </label>
            <p className="business-metrics-note">{text('answerNote')}</p>
            <label>
              {text('origin')}
              <input
                type="url"
                required
                value={draft.canonicalOrigin}
                disabled={busy || !!pending.current}
                onChange={(e) => setDraft({ ...draft, canonicalOrigin: e.target.value })}
              />
            </label>
            <label>
              {text('providers')}
              <input
                value={providerText}
                disabled={busy || !!pending.current}
                onChange={(e) => setProviderText(e.target.value)}
              />
            </label>
            <label className="discovery-check">
              <input
                type="checkbox"
                checked={draft.analyticsEnabled}
                disabled={busy || !!pending.current}
                onChange={(e) => setDraft({ ...draft, analyticsEnabled: e.target.checked })}
              />
              {text('analytics')}
            </label>
            {error && (
              <div role="alert">
                <p>{text(error)}</p>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    if (!confirmDiscardChanges(i18n.language, form.current)) return;
                    setDraft(null);
                    pending.current = undefined;
                    setRevision((v) => v + 1);
                  }}
                >
                  {text('reload')}
                </Button>
              </div>
            )}
            <div className="discovery-actions">
              <Button type="submit" disabled={busy}>
                {text(busy ? 'saving' : pending.current ? 'retry' : 'save')}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
