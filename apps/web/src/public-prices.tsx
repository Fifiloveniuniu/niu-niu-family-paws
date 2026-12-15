import PublicHolidayList from './public-holiday-list';
import PublicPriceCalculator from './public-price-calculator';
import {
  PricingServiceIcon,
  PricingNoteArtwork,
  PriceCategoryArtwork,
  WeightBandArtwork,
  CoatCueArtwork,
  CareInclusionArtwork,
  AddOnArtwork,
  PackageArtwork,
  type CoatCueKind,
} from './marketing-page-artwork';
import { displayPriceName as priceName } from './price-label';
import Button from './button';
import React from 'react';
import { useTranslation } from 'react-i18next';
import supplied from '../../../packages/pricing/source-rates.json';
import {
  packageSavings,
  type PriceRate,
  type PricingConfig,
} from '../../../packages/pricing/calculations';
import { englishCatalog, localeFor, uiText, uiValue } from './i18n.ts';
export default function PublicPrices() {
  const { i18n } = useTranslation();
  const [rates, setRates] = React.useState<PriceRate[]>(supplied as PriceRate[]);
  const [config, setConfig] = React.useState<PricingConfig | null>(null);
  const [fee, setFee] = React.useState(20);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'error'>('loading');
  const [revision, retry] = React.useReducer((value) => value + 1, 0);
  React.useEffect(() => {
    setStatus('loading');
    setConfig(null);
    const abort = new AbortController();
    let active = true;
    const timeout = setTimeout(() => abort.abort(), 8000);
    void fetch('/api/public/pricing', { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const config: PricingConfig = await response.json();
        if (active) {
          setConfig(config);
          setRates(config.rates);
          setFee(config.holidayPercent);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (active) {
          setRates([]);
          setStatus('error');
        }
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      abort.abort();
    };
  }, [revision]);
  const t = (key: string, values: Record<string, unknown> = {}) =>
    uiText('ui.publicPrices.' + key, values);
  const money = (cents: number) =>
    new Intl.NumberFormat(localeFor(i18n.language), { style: 'currency', currency: 'USD' }).format(
      cents / 100,
    );
  const groups = [
    ['boarding', 'boarding'],
    ['price2.jpg', 'dogBath'],
    ['price3.jpg', 'dogGrooming'],
    ['price4.jpg', 'catBath'],
    ['package', 'packages'],
    ['other', 'other'],
  ] as const;
  const belongs = (rate: PriceRate, key: string) =>
    key === 'boarding'
      ? rate.kind === 'boarding'
      : key === 'package'
        ? rate.kind === 'package'
        : key === 'other'
          ? ['service', 'addon'].includes(rate.kind) &&
            !['price2.jpg', 'price3.jpg', 'price4.jpg'].includes(rate.source)
          : rate.source === key && rate.kind !== 'boarding' && rate.kind !== 'package';
  return (
    <div className="public-source-prices">
      <PublicPriceCalculator config={config} loading={status === 'loading'} onRetryRates={retry} />
      {status === 'loading' && <p role="status">{t('checking')}</p>}
      {status === 'error' && (
        <p role="alert">
          {t('unavailable')}{' '}
          <Button variant="secondary" onClick={retry}>
            {uiText('ui.workspace.retry')}
          </Button>
        </p>
      )}
      {groups.map(([key, label]) => {
        const rows = rates.filter((rate) => rate.active && belongs(rate, key));
        if (key === 'package' && status === 'ready')
          return (
            <section
              key={key}
              className="public-price-group package-offers"
              id="boarding-packages"
              aria-label={t(label)}
            >
              <h2>
                <PricingServiceIcon kind={key} />
                {t(label)}
              </h2>
              {rows.length ? (
                <div className="package-offer-grid">
                  {rows.map((rate) => {
                    const savings = packageSavings(rate, rates);
                    return (
                      <article
                        key={rate.id}
                        className="package-offer-card"
                        data-species={rate.species}
                      >
                        <div className="package-card-top">
                          <PackageArtwork species={rate.species as 'dog' | 'cat' | 'rabbit'} />
                          <span className="package-species">
                            {uiText(`common.species.${rate.species}`)}
                          </span>
                          <span className="package-day-count">
                            {t('packageDays', { count: rate.days })}
                          </span>
                          <h3>{priceName(rate, i18n.language)}</h3>
                        </div>
                        <div className="package-card-bottom">
                          <strong className="package-offer-price">{money(rate.minCents)}</strong>
                          {savings && savings.savingsCents > 0 && (
                            <p className="package-offer-savings">
                              {t('packageSavings', {
                                amount: money(savings.savingsCents),
                                percent: savings.percent.toFixed(2),
                              })}
                            </p>
                          )}
                          {(!savings || savings.savingsCents <= 0) && (
                            <p className="package-discount-pending">{t('discountPending')}</p>
                          )}
                          <p className="package-purchase-status">{t('purchasePending')}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="package-empty-state">
                  <div className="package-species-grid">
                    {(['dog', 'cat', 'rabbit'] as const).map((species) => (
                      <article key={species} data-species={species}>
                        <div className="package-card-top">
                          <PackageArtwork species={species} />
                          <h3>{uiText(`common.species.${species}`)}</h3>
                        </div>
                        <div className="package-card-bottom">
                          <p>{t('packageChoices')}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                  <p>{t('packagesPending')}</p>
                </div>
              )}
            </section>
          );
        if (!rows.length) return null;
        return (
          <section
            key={key}
            className="public-price-group"
            data-price-group={key}
            id={
              key === 'boarding'
                ? 'service-prices'
                : {
                    'price2.jpg': 'dog-bath',
                    'price3.jpg': 'dog-grooming',
                    'price4.jpg': 'cat-bath',
                    package: 'boarding-packages',
                    other: 'other-care',
                  }[key]
            }
            aria-label={t(label)}
          >
            <h2>
              <PricingServiceIcon kind={key} />
              {t(label)}
            </h2>
            <div className="public-price-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col" title={t('service')}>
                      <PricingServiceIcon kind="table-service" />
                      <span className="price-column-label">{t('service')}</span>
                    </th>
                    <th scope="col" title={t(key === 'boarding' ? 'daily' : 'price')}>
                      <PricingServiceIcon kind="table-price" />
                      <span className="price-column-label">
                        {t(key === 'boarding' ? 'daily' : 'price')}
                      </span>
                    </th>
                    {key === 'package' && (
                      <th scope="col" title={t('savings')}>
                        <PricingServiceIcon kind="table-savings" />
                        <span className="price-column-label">{t('savings')}</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((rate) => {
                    const savings = packageSavings(rate, rates);
                    const original = supplied.find((row) => row.id === rate.id);
                    const sourceLabel =
                      rate.name === original?.name && rate.source === original?.source
                        ? rate.name.toLowerCase()
                        : '';
                    const cues: CoatCueKind[] = [
                      /short hair/.test(sourceLabel) ? 'short' : null,
                      /long hair/.test(sourceLabel) ? 'long' : null,
                      /double coat/.test(sourceLabel) ? 'double' : null,
                      /straight/.test(sourceLabel) ? 'straight' : null,
                      /wavy/.test(sourceLabel) ? 'wavy' : null,
                      /doodle/.test(sourceLabel) ? 'doodle' : null,
                      /curly/.test(sourceLabel) ? 'curly' : null,
                      /full body/.test(sourceLabel)
                        ? 'body'
                        : /back fur/.test(sourceLabel)
                          ? 'back'
                          : /belly/.test(sourceLabel)
                            ? 'belly'
                            : /pad trim/.test(sourceLabel)
                              ? 'paws'
                              : /ear care/.test(sourceLabel)
                                ? 'ears'
                                : /teeth/.test(sourceLabel)
                                  ? 'tooth'
                                  : /flea/.test(sourceLabel)
                                    ? 'flea'
                                    : null,
                    ].filter((cue): cue is CoatCueKind => cue !== null);
                    const size = /^x.?small/.test(sourceLabel)
                      ? 0
                      : /^small/.test(sourceLabel)
                        ? 1
                        : /^medium/.test(sourceLabel)
                          ? 2
                          : /^x.?large/.test(sourceLabel)
                            ? 4
                            : /^large/.test(sourceLabel)
                              ? 3
                              : 2;
                    const coat = /curly|doodle/.test(sourceLabel)
                      ? 'curly'
                      : /long|double/.test(sourceLabel)
                        ? 'long'
                        : /straight|wavy/.test(sourceLabel)
                          ? 'straight'
                          : /short/.test(sourceLabel)
                            ? 'short'
                            : undefined;
                    return (
                      <tr key={rate.id}>
                        <td>
                          {rate.kind === 'boarding' &&
                          rate.minWeightLb !== null &&
                          rate.maxWeightLb !== null ? (
                            <div className="price-weight-visual">
                              <WeightBandArtwork
                                minimum={rate.minWeightLb}
                                maximum={rate.maxWeightLb}
                                limit={Math.max(
                                  ...rates
                                    .filter((row) => row.kind === 'boarding')
                                    .map((row) => row.maxWeightLb ?? 0),
                                  1,
                                )}
                              />
                              <span className="price-row-label">
                                {rate.minWeightLb}–{rate.maxWeightLb}{' '}
                                <abbr title={uiText('ui.publicCalculator.pounds')}>lb</abbr>
                                {(rate.name !== supplied.find((row) => row.id === rate.id)?.name ||
                                  rate.nameZh !==
                                    supplied.find((row) => row.id === rate.id)?.nameZh ||
                                  rate.nameEs !==
                                    supplied.find((row) => row.id === rate.id)?.nameEs) && (
                                  <small>{priceName(rate, i18n.language)}</small>
                                )}
                              </span>
                            </div>
                          ) : ['price2.jpg', 'price3.jpg', 'price4.jpg'].includes(key) &&
                            ['dog', 'cat'].includes(rate.species) ? (
                            <div className="price-category-cell">
                              <span className="price-row-icons">
                                <PriceCategoryArtwork
                                  species={rate.species === 'cat' ? 'cat' : 'dog'}
                                  size={size}
                                  coat={rate.species === 'cat' ? coat : undefined}
                                  deep={rate.species === 'cat' && /deep/.test(sourceLabel)}
                                  prominent
                                />
                                {cues.map((cue) => (
                                  <span
                                    className="price-row-cue"
                                    key={cue}
                                    title={uiText('ui.coatCue.' + cue)}
                                  >
                                    <CoatCueArtwork kind={cue} />
                                  </span>
                                ))}
                              </span>
                              <span
                                className={`price-row-label${rate.kind === 'addon' ? ' price-row-label-addon' : ''}`}
                              >
                                <span>{priceName(rate, i18n.language)}</span>
                                {rate.kind === 'addon' && (
                                  <small className="price-addon-label">
                                    <AddOnArtwork />
                                    {t('addon')}
                                  </small>
                                )}
                              </span>
                            </div>
                          ) : (
                            priceName(rate, i18n.language)
                          )}
                          {rate.kind === 'addon' &&
                            !(
                              ['price2.jpg', 'price3.jpg', 'price4.jpg'].includes(key) &&
                              ['dog', 'cat'].includes(rate.species)
                            ) && (
                              <small className="price-addon-label">
                                <AddOnArtwork />
                                {t('addon')}
                              </small>
                            )}
                        </td>
                        <td>
                          {money(rate.minCents)}
                          {rate.maxCents !== rate.minCents ? ' – ' + money(rate.maxCents) : ''}
                        </td>
                        {key === 'package' && (
                          <td>
                            {savings
                              ? `${money(savings.savingsCents)} (${savings.percent.toFixed(2)}%)`
                              : uiText('common.notAvailable')}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {['price2.jpg', 'price3.jpg', 'price4.jpg'].includes(key) && (
              <aside className="pricing-policy-notes price-inclusions">
                <h3>{t('includedIn')}</h3>
                <div className="pricing-policy-grid price-inclusion-grid">
                  {(
                    uiValue(
                      ('ui.publicPrices.includes.' + key) as keyof typeof englishCatalog,
                      i18n.language,
                    ) as string[]
                  ).map((item, index) => (
                    <article key={index}>
                      <CareInclusionArtwork
                        kind={
                          (key === 'price2.jpg'
                            ? ['bath', 'brush', 'nails', 'ears', 'paws']
                            : key === 'price3.jpg'
                              ? ['bath', 'haircut', 'brush', 'nails', 'ears']
                              : ['bath', 'dry', 'deshed', 'nails', 'eyes'])[index] as
                            | 'bath'
                            | 'brush'
                            | 'nails'
                            | 'ears'
                            | 'paws'
                            | 'haircut'
                            | 'dry'
                            | 'deshed'
                            | 'eyes'
                        }
                      />
                      <h4>{item}</h4>
                    </article>
                  ))}
                </div>
              </aside>
            )}
            {key === 'boarding' && (
              <aside className="pricing-policy-notes" aria-labelledby="pricing-care-notes">
                <h3 id="pricing-care-notes">{t('careNotes')}</h3>
                <div className="pricing-policy-grid">
                  <article>
                    <PricingNoteArtwork kind="daily" />
                    <h4>{t('dailyCare')}</h4>
                    <p>{t('interpolation')}</p>
                  </article>
                  <article>
                    <PricingNoteArtwork kind="holiday" percent={fee} />
                    <h4>{t('holidayStays')}</h4>
                    <p>{t('holiday', { percent: fee })}</p>
                    <PublicHolidayList config={config} />
                  </article>
                  <article>
                    <PricingNoteArtwork kind="booking" />
                    <h4>{t('beforeBooking')}</h4>
                    <p>{t('eligibility')}</p>
                  </article>
                </div>
              </aside>
            )}
          </section>
        );
      })}
    </div>
  );
}
