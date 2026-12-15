import { useState } from 'react';
import {
  boardingRate,
  compareBoardingPackage,
  discountedPackageCents,
  publicPackageTerms,
  regularBoardingCents,
  type PricingConfig,
} from '../../../packages/pricing/calculations';
import {
  publicWeightLb,
  type EstimatePet,
  type estimatePublicVisit,
} from '../../../packages/pricing/public-estimate';
import { useTranslation } from 'react-i18next';
import CustomSelect from './custom-select';
import { localeFor, uiText } from './i18n';
import { displayPriceName } from './price-label';

export default function useBoardingPackagePreview({
  config,
  pets,
  lines,
}: {
  config: PricingConfig | null;
  pets: EstimatePet[];
  lines: ReturnType<typeof estimatePublicVisit>['lines'];
}) {
  const { i18n } = useTranslation();
  const [stayId, setStayId] = useState('');
  const [packageId, setPackageId] = useState('');
  const t = (key: string, values: Record<string, number> = {}) =>
    uiText('ui.packagePreview.' + key, values);
  const locale = localeFor(i18n.language);
  const money = (cents: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(cents / 100);

  const stays = pets.flatMap((pet, index) =>
    pet.services.flatMap((service) => {
      const line = lines.find((item) => item.petId === pet.id && item.serviceId === service.id);
      if (!config || !line?.boarding || line.issue) return [];
      const rate = boardingRate(
        config.rates,
        pet.species,
        Math.round(publicWeightLb(pet) * 1e6) / 1e6,
      );
      if (!rate) return [];
      const petLabel =
        pet.name.trim() || uiText('ui.publicCalculator.petNumber', { number: index + 1 });
      return [
        {
          id: service.id,
          petId: pet.id,
          label: `${petLabel} · ${service.arrival}–${service.pickup}`,
          days: line.boarding.days,
          baseCents: (line.boarding.normalCents ?? 0) + (line.boarding.holidayCents ?? 0),
          rate,
        },
      ];
    }),
  );
  const stay = stays.find((item) => item.id === stayId) ?? stays[0];
  if (!config) return { picker: null, result: null, prepaid: null };
  if (!stay) {
    return {
      picker: (
        <section className="estimate-package-preview">
          <strong>{t('package')}</strong>
          <p>
            {t(
              lines.some((line) => line.boarding && line.issue === 'noRate')
                ? 'noRegularRate'
                : 'addStay',
            )}
          </p>
        </section>
      ),
      result: null,
      prepaid: null,
    };
  }

  const offers = config.rates
    .filter(
      (offer) =>
        offer.active &&
        offer.kind === 'package' &&
        offer.species === stay.rate.rate.species &&
        offer.comparisonRateId === stay.rate.rate.id &&
        offer.days &&
        offer.minCents > 0 &&
        offer.minCents === offer.maxCents,
    )
    .sort((a, b) => a.days! - b.days!);
  const choices = [
    ...offers.map((offer) => ({
      id: offer.id,
      days: offer.days!,
      cents: offer.minCents,
      label: displayPriceName(offer, i18n.language),
    })),
    ...publicPackageTerms
      .filter((term) => !offers.some((offer) => offer.days === term.days))
      .map((term) => ({
        id: `standard-${term.days}`,
        days: term.days,
        cents: discountedPackageCents(stay.rate, term),
        label: uiText('ui.publicPrices.packageDays', { count: term.days }),
      })),
  ].sort((a, b) => a.days - b.days);
  const offer = choices.find((item) => item.id === packageId);
  const daysUsed = offer ? Math.min(stay.days, offer.days) : 0;
  const regularCents = stay.baseCents;
  const creditCents = Math.min(stay.baseCents, regularBoardingCents(stay.rate, daysUsed));
  const boardingDueCents = regularCents - creditCents;
  const prepaidValue = offer
    ? regularBoardingCents(
        { numerator: BigInt(offer.cents), denominator: BigInt(offer.days) },
        daysUsed,
      )
    : 0;
  const stayValue = boardingDueCents + prepaidValue;
  const comparison = offer && compareBoardingPackage(stay.rate, stay.days, stayValue);

  return {
    prepaid: offer ? { petId: stay.petId, serviceId: stay.id, cents: creditCents } : null,
    picker: (
      <section className="estimate-package-preview">
        <div className="estimate-package-fields">
          {stays.length > 1 && (
            <label>
              <span>{t('stay')}</span>
              <CustomSelect
                aria-label={t('stay')}
                value={stay.id}
                onChange={(event) => {
                  setStayId(event.target.value);
                  setPackageId('');
                }}
              >
                {stays.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </CustomSelect>
            </label>
          )}
          <label>
            <span>{t('package')}</span>
            <CustomSelect
              aria-label={t('package')}
              value={offer?.id ?? ''}
              onChange={(event) => setPackageId(event.target.value)}
            >
              <option value="">{t('noPackage')}</option>
              {choices.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} · {money(item.cents)}
                </option>
              ))}
            </CustomSelect>
          </label>
        </div>
      </section>
    ),
    result: offer && (
      <section className="estimate-package-summary" aria-label={t('compare')}>
        <h4>{uiText('ui.publicPrices.packageDays', { count: offer.days })}</h4>
        <dl className="estimate-package-purchase">
          <div className="estimate-package-cost">
            <dt>{t('stayValue')}</dt>
            <dd>
              {comparison && comparison.savingsCents > 0 && <s>{money(regularCents)}</s>}
              <strong>{money(stayValue)}</strong>
            </dd>
          </div>
          {comparison && comparison.savingsCents > 0 && (
            <div className="estimate-package-purchase-savings">
              <dt>{t('purchaseSavings')}</dt>
              <dd>
                <strong>
                  {money(comparison.savingsCents)} ·{' '}
                  {new Intl.NumberFormat(locale, {
                    style: 'percent',
                    maximumFractionDigits: 2,
                  }).format(comparison.percent / 100)}
                </strong>
              </dd>
            </div>
          )}
        </dl>
        <dl className="estimate-package-result">
          <div className="estimate-package-savings">
            <dt>{t('credit')}</dt>
            <dd>{money(-creditCents)}</dd>
          </div>
          <div>
            <dt>
              <strong>{t('boardingDue')}</strong>
            </dt>
            <dd>{money(boardingDueCents)}</dd>
          </div>
        </dl>
        <p>
          {t('daysApplied', { used: daysUsed, total: offer.days })} {t('excluded')}
        </p>
        <p>{t('coverage')}</p>
      </section>
    ),
  };
}
