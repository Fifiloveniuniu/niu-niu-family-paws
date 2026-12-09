import React from 'react';
import Button from './button';
import { uiText } from './i18n';
import type { TaxLocationInput, TaxLocationResult } from '../../../packages/pricing/tax-location';
export default function EstimateTaxLocation({
  onChange,
}: {
  onChange: (result: TaxLocationResult | null) => void;
}) {
  const t = (key: string) => uiText('ui.taxLocation.' + key);
  const [zip, setZip] = React.useState('');
  const [result, setResult] = React.useState<TaxLocationResult | null>(null);
  const [state, setState] = React.useState<'idle' | 'loading' | 'denied'>('idle');
  const request = React.useRef(0);
  const abort = React.useRef<AbortController | null>(null);
  const active = React.useRef(true);
  React.useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      request.current++;
      abort.current?.abort();
    };
  }, []);
  const lookup = React.useCallback(
    async (input: TaxLocationInput) => {
      const id = ++request.current;
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setState('loading');
      setResult(null);
      onChange(null);
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch('/api/public/tax-location', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const value: TaxLocationResult = await response.json();
        if (active.current && request.current === id) {
          setResult(value);
          onChange(value.status === 'matched' ? value : null);
          setState('idle');
        }
      } catch {
        if (active.current && request.current === id) {
          setResult({
            status: 'unavailable',
            percent: null,
            approximate: 'zip' in input,
            source: 'https://services.maps.cdtfa.ca.gov/',
          });
          setState('idle');
        }
      } finally {
        clearTimeout(timeout);
      }
    },
    [onChange],
  );
  React.useEffect(() => {
    if (!/^\d{5}(-\d{4})?$/.test(zip)) return;
    const timeout = setTimeout(() => void lookup({ zip }), 400);
    return () => clearTimeout(timeout);
  }, [zip, lookup]);
  function locate() {
    const id = ++request.current;
    abort.current?.abort();
    onChange(null);
    setResult(null);
    if (!navigator.geolocation) {
      setState('denied');
      return;
    }
    setState('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (active.current && request.current === id)
          void lookup({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      },
      () => {
        if (active.current && request.current === id) setState('denied');
      },
      { timeout: 8000, maximumAge: 300000 },
    );
  }
  const invalid = !!zip && !/^\d{5}(-\d{4})?$/.test(zip);
  return (
    <fieldset className="estimate-tax-location">
      <legend>{t('title')}</legend>
      <div className="estimate-location-controls">
        <label>
          {t('zip')}
          <input
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={10}
            value={zip}
            aria-invalid={invalid || undefined}
            aria-describedby="estimate-location-status"
            onChange={(event) => {
              request.current++;
              abort.current?.abort();
              setZip(event.target.value.trim());
              setResult(null);
              setState('idle');
              onChange(null);
            }}
          />
        </label>
        <Button type="button" variant="secondary" onClick={locate} disabled={state === 'loading'}>
          {t('detect')}
        </Button>
      </div>
      <p>{t('coverage')}</p>
      <p id="estimate-location-status" role="status">
        {invalid
          ? t('invalid')
          : state === 'loading'
            ? t('checking')
            : state === 'denied'
              ? t('denied')
              : result?.status === 'matched'
                ? `${result.percent}% · ${result.jurisdiction ?? ''} · ${result.approximate ? t('approximate') : t('matched')}`
                : result
                  ? t(result.status)
                  : t('hint')}
      </p>
      {(result?.status === 'unavailable' || state === 'denied') && /^\d{5}(-\d{4})?$/.test(zip) && (
        <Button type="button" variant="secondary" onClick={() => void lookup({ zip })}>
          {uiText('ui.workspace.retry')}
        </Button>
      )}
      {result?.status === 'matched' && (
        <a className="text-link" href={result.source} target="_blank" rel="noreferrer">
          {t('source')}
        </a>
      )}
    </fieldset>
  );
}
