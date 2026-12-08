import React from 'react';
import { useTranslation } from 'react-i18next';
import type { components } from '../../../packages/contracts/generated';
import { ApiError, apiJson } from './api-client';
import { uiText } from './i18n';
import Button from './button';
import Icon from './icons';
import IconButton from './icon-button';
import Modal from './modal';
type Preferences = components['schemas']['BrandCardPreferences'];
type Write = components['schemas']['BrandCardPreferencesWrite'];
type Design = Write['order'][number];
const text = (key: string) => uiText('ui.branding.' + key);
export function useCardPreferences() {
  const [value, setValue] = React.useState<Preferences>();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  const pending = React.useRef<Write | undefined>(undefined);
  const inFlight = React.useRef(false);
  const controller = React.useRef<AbortController | undefined>(undefined);
  const load = React.useCallback(async () => {
    if (inFlight.current) return;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    try {
      const result = await apiJson<Preferences>('/settings/brand-cards', { signal: abort.signal });
      if (!abort.signal.aborted) {
        setValue(result);
        pending.current = undefined;
        setError('');
      }
    } catch {
      if (!abort.signal.aborted) setError('preferencesLoadError');
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }, []);
  React.useEffect(() => {
    void load();
    return () => controller.current?.abort();
  }, [load]);
  const attempt = async () => {
    if (inFlight.current || !pending.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await apiJson<Preferences>('/settings/brand-cards', { body: pending.current });
      setValue(result);
      pending.current = undefined;
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 409) {
        pending.current = undefined;
        setError('preferencesConflict');
      } else if (failure instanceof ApiError && [400, 401, 403].includes(failure.status)) {
        pending.current = undefined;
        setError('preferencesSaveError');
      } else setError('preferencesUnknown');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const save = (order: Design[], deleted: Design[]) => {
    if (!value || busy || error || pending.current || inFlight.current) return;
    pending.current = { order, deleted, version: value.version, operationId: crypto.randomUUID() };
    void attempt();
  };
  return { value, busy, error, load, save, retry: attempt, canRetry: !!pending.current };
}
export function CardPreferencesDialog({
  state,
  onClose,
  onPreview,
}: {
  state: ReturnType<typeof useCardPreferences>;
  onClose: () => void;
  onPreview: (id: string) => void;
}) {
  useTranslation();
  const { value, busy, error } = state;
  return (
    <Modal
      title={text('manageDesigns')}
      onClose={onClose}
      disabled={busy}
      className="branding-preferences-modal"
    >
      <p>{text('rankingHint')}</p>
      {error && (
        <div role="alert">
          <p>{text(error)}</p>
          {state.canRetry && (
            <Button onClick={() => void state.retry()} disabled={busy}>
              {text('retry')}
            </Button>
          )}{' '}
          <Button variant="secondary" onClick={() => void state.load()} disabled={busy}>
            {text('reloadDesigns')}
          </Button>
        </div>
      )}
      {!value ? (
        <p role="status">{text('loading')}</p>
      ) : (
        <>
          <ol className="branding-design-list">
            {value.order.map((id, index) => (
              <li key={id}>
                <span className="branding-design-rank">{index + 1}</span>
                <button
                  className="branding-design-preview"
                  onClick={() => onPreview(id)}
                  disabled={busy}
                >
                  {text('style' + id)}
                  {index === 0 && <small>{text('preferred')}</small>}
                </button>
                <div className="branding-design-actions">
                  <IconButton
                    aria-label={text('moveUp') + ': ' + text('style' + id)}
                    disabled={busy || !!error || index === 0}
                    onClick={() => {
                      const order = [...value.order];
                      [order[index - 1], order[index]] = [order[index], order[index - 1]];
                      state.save(order, value.deleted);
                    }}
                  >
                    <Icon name="chevron-left" className="branding-rank-up" />
                  </IconButton>
                  <IconButton
                    aria-label={text('moveDown') + ': ' + text('style' + id)}
                    disabled={busy || !!error || index === value.order.length - 1}
                    onClick={() => {
                      const order = [...value.order];
                      [order[index + 1], order[index]] = [order[index], order[index + 1]];
                      state.save(order, value.deleted);
                    }}
                  >
                    <Icon name="chevron-right" className="branding-rank-down" />
                  </IconButton>
                  <IconButton
                    aria-label={text('deleteDesign') + ': ' + text('style' + id)}
                    disabled={busy || !!error}
                    onClick={() =>
                      state.save(
                        value.order.filter((item) => item !== id),
                        [...value.deleted, id],
                      )
                    }
                  >
                    <Icon name="trash" />
                  </IconButton>
                </div>
              </li>
            ))}
          </ol>
          {value.order.length === 0 && <p>{text('noDesigns')}</p>}
          {value.deleted.length > 0 && (
            <section className="branding-deleted-designs">
              <h3>{text('deletedDesigns')}</h3>
              <p>{text('restoreHint')}</p>
              {value.deleted.map((id) => (
                <div key={id}>
                  <span>{text('style' + id)}</span>
                  <Button
                    variant="secondary"
                    icon="reset"
                    disabled={busy || !!error}
                    onClick={() =>
                      state.save(
                        [...value.order, id],
                        value.deleted.filter((item) => item !== id),
                      )
                    }
                  >
                    {text('restoreDesign')}
                  </Button>
                </div>
              ))}
            </section>
          )}
        </>
      )}
      {busy && <p role="status">{text('savingDesigns')}</p>}
    </Modal>
  );
}
