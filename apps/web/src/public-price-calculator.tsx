import './public-price-calculator.css';
import Icon from './icons';
import CustomSelect from './custom-select';
import CustomDateInput from './custom-date-input';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { boardingRate, type PricingConfig } from '../../../packages/pricing/calculations';
import { estimateBoarding } from '../../../packages/pricing/estimate';
import { localeFor, speciesText, uiText } from './i18n';
import { priceName } from './price-label';
import { MarketingDetailIcon, PricingCalculatorArtwork } from './marketing-page-artwork';

export default function PublicPriceCalculator({
  config,
  loading,
  onRateChange,
}: {
  config: PricingConfig | null;
  loading: boolean;
  onRateChange: (id: string | null) => void;
}) {
  const { i18n } = useTranslation();
  const t = (key: string) => uiText('ui.publicCalculator.' + key);
  const [species, setSpecies] = useState('dog');
  const [service, setService] = useState('boarding');
  const [weight, setWeight] = useState('');
  const [unit, setUnit] = useState('lb');
  const [preciseWeightLb, setPreciseWeightLb] = useState<number | null>(null);
  const [arrival, setArrival] = useState('');
  const [pickup, setPickup] = useState('');
  const [category, setCategory] = useState('');
  const money = (cents: number) =>
    new Intl.NumberFormat(localeFor(i18n.language), { style: 'currency', currency: 'USD' }).format(
      cents / 100,
    );
  const weightValue = Number(weight);
  const weightLb = preciseWeightLb ?? (unit === 'lb' ? weightValue : weightValue * 2.2046226218);
  const validWeight =
    weight !== '' && Number.isFinite(weightValue) && weightValue > 0 && weightLb <= 10000;
  const complete = validWeight && arrival !== '' && pickup !== '';
  const quote =
    config && complete
      ? estimateBoarding(config, species, weightLb / 2.2046226218, arrival, pickup)
      : null;
  const services =
    config?.rates.filter(
      (rate) =>
        rate.active &&
        rate.kind === 'service' &&
        rate.species === species &&
        rate.minCents === rate.maxCents,
    ) ?? [];
  const selected = services.find((rate) => rate.id === category);
  const total = service === 'boarding' ? quote?.totalCents : selected?.minCents;
  const message = !config
    ? loading
      ? uiText('ui.publicPrices.checking')
      : t('unavailable')
    : service === 'boarding'
      ? weight && !validWeight
        ? t('weightInvalid')
        : !complete
          ? t('fill')
          : !quote
            ? t('dateInvalid')
            : quote.totalCents === null
              ? t('noRate')
              : null
      : services.length === 0
        ? t('noRate')
        : !selected
          ? t('categoryHelp')
          : null;
  const holidayDates =
    config?.holidays.filter((day) => quote && day >= arrival && day <= pickup).sort() ?? [];
  const matchedRateId =
    message || !config
      ? null
      : service === 'boarding'
        ? (boardingRate(config.rates, species, Math.round(weightLb * 1e6) / 1e6)?.rate.id ?? null)
        : (selected?.id ?? null);
  useEffect(() => {
    onRateChange(matchedRateId);
  }, [matchedRateId, onRateChange]);
  return (
    <section
      id="price-calculator"
      className="public-price-calculator"
      aria-labelledby="price-calculator-title"
    >
      <header className="price-calculator-heading">
        <h2 id="price-calculator-title">
          <MarketingDetailIcon kind="tag" />
          {t('title')}
        </h2>
        <p>{t('intro')}</p>
      </header>
      <div className="price-calculator-layout">
        <div className="price-calculator-fields">
          <label>
            {t('pet')}
            <CustomSelect
              aria-label={t('pet')}
              value={species}
              onChange={(event) => {
                setSpecies(event.target.value);
                setCategory('');
              }}
            >
              {['dog', 'cat', 'rabbit'].map((value) => (
                <option key={value} value={value}>
                  {speciesText(value)}
                </option>
              ))}
            </CustomSelect>
          </label>
          <label>
            {t('service')}
            <CustomSelect
              aria-label={t('service')}
              value={service}
              onChange={(event) => setService(event.target.value)}
            >
              <option value="boarding">{t('boarding')}</option>
              <option value="grooming">{t('grooming')}</option>
            </CustomSelect>
          </label>
          {service === 'boarding' ? (
            <>
              <label>
                {t('weight')}
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={weight}
                  onChange={(event) => {
                    setWeight(event.target.value);
                    setPreciseWeightLb(null);
                  }}
                  aria-invalid={(weight !== '' && !validWeight) || undefined}
                />
              </label>
              <label>
                {t('unit')}
                <CustomSelect
                  aria-label={t('unit')}
                  value={unit}
                  onChange={(event) => {
                    const next = event.target.value;
                    if (validWeight) {
                      setPreciseWeightLb(weightLb);
                      setWeight(
                        String(
                          Number((next === 'lb' ? weightLb : weightLb / 2.2046226218).toFixed(6)),
                        ),
                      );
                    }
                    setUnit(next);
                  }}
                >
                  <option value="lb">{t('pounds')}</option>
                  <option value="kg">{t('kilos')}</option>
                </CustomSelect>
              </label>
              <label>
                {t('arrival')}
                <CustomDateInput aria-label={t('arrival')} value={arrival} onChange={setArrival} />
              </label>
              <label>
                {t('pickup')}
                <CustomDateInput
                  aria-label={t('pickup')}
                  placeholder="YYYY-MM-DD"
                  min={arrival || undefined}
                  value={pickup}
                  onChange={setPickup}
                />
              </label>
            </>
          ) : (
            <label className="price-calculator-wide">
              {t('category')}
              <CustomSelect
                aria-label={t('category')}
                value={selected?.id ?? ''}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">{t('choose')}</option>
                {services.map((rate) => (
                  <option key={rate.id} value={rate.id}>
                    {priceName(rate, i18n.language)}
                  </option>
                ))}
              </CustomSelect>
            </label>
          )}
        </div>
        <div className="price-calculator-result" aria-live="polite" aria-atomic="true">
          <div className="price-calculator-result-heading">
            <p>{t(service === 'boarding' ? 'estimate' : 'listed')}</p>
            <PricingCalculatorArtwork />
          </div>
          {message ? (
            <p className="price-calculator-message">{message}</p>
          ) : (
            <>
              <output className="price-calculator-total">
                {typeof total === 'number' ? money(total) : '—'}
              </output>
              {service === 'boarding' && quote && (
                <dl>
                  {[
                    [t('daily'), money(quote.dailyCents!)],
                    [
                      t('normal'),
                      `${quote.normalDays} ${t('days')} · ${money(quote.normalCents!)}`,
                    ],
                    [
                      t('holiday'),
                      `${quote.holidayDays} ${t('days')} · ${money(quote.holidayCents!)}`,
                    ],
                    [
                      t('surcharge'),
                      `${config!.holidayPercent}% · ${money(quote.surchargeCents!)}`,
                    ],
                    [t('total'), `${quote.days} ${t('days')} · ${money(quote.totalCents!)}`],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {service === 'boarding' && holidayDates.length > 0 && (
                <p className="price-calculator-holidays">
                  <Icon name="calendar" />
                  {t('holiday')}:{' '}
                  {holidayDates
                    .map((day) =>
                      new Intl.DateTimeFormat(localeFor(i18n.language), {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        timeZone: 'UTC',
                      }).format(new Date(day + 'T00:00:00Z')),
                    )
                    .join(' · ')}
                </p>
              )}
              {service === 'grooming' && selected && <p>{priceName(selected, i18n.language)}</p>}
            </>
          )}
        </div>
      </div>
      <p className="price-calculator-note">
        {t(service === 'boarding' ? 'boardingNote' : 'serviceNote')}
      </p>
    </section>
  );
}
