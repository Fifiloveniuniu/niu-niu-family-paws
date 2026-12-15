import PublicHolidayList from './public-holiday-list';
import EstimateTaxLocation from './estimate-tax-location';
import type { TaxLocationResult } from '../../../packages/pricing/tax-location';
import { estimateLocationTaxPreview } from '../../../packages/pricing/estimate-tax';
import { itemizeEstimateStay } from '../../../packages/pricing/estimate-holidays';
import type { HolidayCatalog } from '../../../packages/pricing/holiday-catalog';
import { trackActivity } from './site-analytics';
import './public-price-calculator.css';
import Icon from './icons';
import Button from './button';
import IconButton from './icon-button';
import Modal from './modal';
import CustomSelect from './custom-select';
import CustomDateInput from './custom-date-input';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PricingConfig } from '../../../packages/pricing/calculations';
import {
  convertPublicWeight,
  estimatePublicVisit,
  estimateServiceAddons,
  listedEstimateServices,
  newEstimatePet,
  newEstimateService,
  type EstimatePet,
  type EstimateService,
} from '../../../packages/pricing/public-estimate';
import { localeFor, speciesText, uiText } from './i18n';
import { displayPriceName as priceName } from './price-label';
import useBoardingPackagePreview from './boarding-package-preview';
import {
  CoatCueArtwork,
  PriceCategoryArtwork,
  PricingServiceIcon,
  PricingCalculatorArtwork,
} from './marketing-page-artwork';

export default function PublicPriceCalculator({
  config,
  loading,
  onRetryRates,
}: {
  config: PricingConfig | null;
  loading: boolean;
  onRetryRates: () => void;
}) {
  const { i18n } = useTranslation();
  const t = (key: string, values: Record<string, unknown> = {}) =>
    uiText('ui.publicCalculator.' + key, values);
  const [open, setOpen] = useState(false);
  const [pets, setPets] = useState<EstimatePet[]>([]);
  const [draft, setDraft] = useState<EstimatePet>(() => newEstimatePet('pet-1'));
  const [selectedPetId, setSelectedPetId] = useState('');
  const [added, setAdded] = useState('');
  const [taxLocation, setTaxLocation] = useState<TaxLocationResult | null>(null);
  const sequence = useRef(2);
  const visit = estimatePublicVisit(config, pets);
  const [holidayCatalogs, setHolidayCatalogs] = useState<Record<string, HolidayCatalog | null>>({});
  const existing = pets.find((pet) => pet.id === selectedPetId);
  const draftPetLabel =
    draft.name.trim() ||
    t('petNumber', { number: existing ? pets.indexOf(existing) + 1 : pets.length + 1 });
  const draftVisit = estimatePublicVisit(config, [
    { ...draft, services: [...(existing?.services ?? []), ...draft.services] },
  ]);
  const draftLine = draftVisit.lines.find((line) => line.serviceId === draft.services[0].id)!;
  const money = (cents: number) =>
    new Intl.NumberFormat(localeFor(i18n.language), {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  const serviceName = (kind: EstimateService['kind']) =>
    kind === 'visit'
      ? uiText('ui.marketingPages.dropInVisits')
      : kind === 'walk'
        ? uiText('ui.marketingPages.dogWalking')
        : kind === 'other'
          ? uiText('ui.publicPrices.other')
          : t(kind);
  const issueMessage = (pet: EstimatePet, service: EstimateService, issue: string) =>
    issue === 'noRate'
      ? t('noRateDetails', {
          details: [
            serviceName(service.kind),
            speciesText(pet.species),
            pet.weight ? pet.weight + ' ' + pet.unit : '',
            service.coat ? t(service.coat) : '',
          ]
            .filter(Boolean)
            .join(' · '),
        })
      : t(issue === 'fill' && selectedPetId && pet.weight ? 'fillDates' : issue);
  const date = (day: string) =>
    new Intl.DateTimeFormat(localeFor(i18n.language), {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(day + 'T00:00:00Z'));
  const updatePet = (_id: string, update: (pet: EstimatePet) => EstimatePet) => {
    setAdded('');
    setDraft(update);
  };
  const updateService = (_petId: string, id: string, patch: Partial<EstimateService>) => {
    setAdded('');
    setDraft((pet) => ({
      ...pet,
      services: pet.services.map((service) =>
        service.id === id ? { ...service, ...patch } : service,
      ),
    }));
  };
  const addPet = () => {
    setAdded('');
    if (draftLine.totalCents === null) return;
    setAdded(
      t('added', {
        name: draftPetLabel,
        service:
          draft.services[0].kind === 'boarding'
            ? t('boarding')
            : draftLine.selected
              ? priceName(draftLine.selected, i18n.language)
              : t('service'),
      }),
    );
    setPets((current) =>
      existing
        ? current.map((pet) =>
            pet.id === selectedPetId
              ? {
                  ...pet,
                  weight: draft.weight,
                  unit: draft.unit,
                  preciseWeightLb: draft.preciseWeightLb,
                  services: [...pet.services, ...draft.services],
                }
              : pet,
          )
        : [...current, draft],
    );
    setSelectedPetId('');
    setDraft(newEstimatePet('pet-' + sequence.current++));
    requestAnimationFrame(() => {
      const receipt = document.querySelector<HTMLElement>('.estimate-live-receipt');
      if (window.matchMedia('(max-width: 760px)').matches) {
        receipt?.focus({ preventScroll: true });
        receipt?.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else {
        const form = document.querySelector<HTMLElement>('.estimate-form-scroll');
        if (form) form.scrollTop = 0;
        if (receipt) receipt.scrollTop = pets.length ? receipt.scrollHeight : 0;
        document
          .querySelector<HTMLElement>('.estimate-pet-choice [role=combobox]')
          ?.focus({ preventScroll: true });
      }
    });
  };
  const removeItem = (petId: string, serviceId: string) => {
    setPets((current) =>
      current
        .map((pet) =>
          pet.id === petId
            ? { ...pet, services: pet.services.filter((service) => service.id !== serviceId) }
            : pet,
        )
        .filter((pet) => pet.services.length),
    );
    if (selectedPetId === petId && existing?.services.length === 1) {
      setSelectedPetId('');
      setDraft(newEstimatePet('pet-' + sequence.current++));
    }
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>('.estimate-pet-choice [role=combobox]')?.focus(),
    );
  };
  const previewPets =
    draftLine.totalCents === null
      ? pets
      : existing
        ? pets.map((pet) =>
            pet.id === selectedPetId
              ? { ...draft, services: [...pet.services, ...draft.services] }
              : pet,
          )
        : [...pets, draft];
  const running = estimatePublicVisit(config, previewPets);
  const packagePreview = useBoardingPackagePreview({
    config,
    pets: previewPets,
    lines: running.lines,
  });
  const hasDraftDetails = !!(
    draft.name ||
    draft.weight ||
    draft.species !== 'dog' ||
    draft.services.some(
      (service) =>
        service.kind !== 'boarding' ||
        service.arrival ||
        service.pickup ||
        service.startTime ||
        service.endTime,
    )
  );
  const tax = estimateLocationTaxPreview(
    config,
    previewPets,
    taxLocation?.percent,
    packagePreview.prepaid,
  );
  const applyingPackage = !!packagePreview.prepaid;
  const showPrepaidTax = applyingPackage && (tax.taxCents === null || tax.taxCents === 0);
  const showTaxEstimate = tax.configured || (applyingPackage && tax.taxCents === 0);
  const displayedTotal = showTaxEstimate ? tax.totalCents : tax.subtotalCents;
  const pending = !config
    ? loading
      ? uiText('ui.publicPrices.checking')
      : t('unavailable')
    : draftLine.issue === 'noRate'
      ? t('quoteRequired')
      : t('completeDetails');
  const holidayYears = [
    ...new Set(
      [...visit.lines, draftLine]
        .flatMap((line) => line.holidayDates)
        .map((day) => day.slice(0, 4)),
    ),
  ]
    .sort()
    .join(',');
  useEffect(() => {
    const missing = holidayYears.split(',').filter((year) => year && !(year in holidayCatalogs));
    if (!missing.length) return;
    let active = true;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 8000);
    void Promise.all(
      missing.map(async (year) => {
        try {
          const response = await fetch('/api/public/holiday-presets?year=' + year, {
            signal: abort.signal,
          });
          if (!response.ok) throw Error();
          return [year, await response.json()] as const;
        } catch {
          return [year, null] as const;
        }
      }),
    )
      .then((entries) => {
        if (active) setHolidayCatalogs((old) => ({ ...old, ...Object.fromEntries(entries) }));
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      abort.abort();
    };
  }, [holidayYears]);
  const holidayName = (day: string) =>
    [
      ...new Set(
        holidayCatalogs[day.slice(0, 4)]?.groups.flatMap((group) =>
          group.entries
            .filter((entry) => entry.date === day)
            .map((entry) => uiText('ui.holidayPresets.' + entry.key)),
        ) ?? [],
      ),
    ].join(' / ') || t('configuredHoliday');
  const holidayItems = (line: typeof draftLine, firstDay: string) => {
    const items = itemizeEstimateStay(line, firstDay);
    return items.length ? (
      <ul className="estimate-holiday-items" aria-label={t('boarding')}>
        {items.map((item) => (
          <li key={item.firstDay} data-stay-kind={item.kind}>
            <div>
              <strong>{item.kind === 'holiday' ? holidayName(item.firstDay) : t('normal')}</strong>
              <time dateTime={item.firstDay}>
                {date(item.firstDay)}
                {item.lastDay !== item.firstDay ? ' – ' + date(item.lastDay) : ''}
              </time>
              {item.days > 1 && (
                <small>
                  {t('daily')}:{' '}
                  {item.baseCents !== item.days * line.boarding!.dailyCents! ? '≈ ' : ''}
                  {money(line.boarding!.dailyCents!)}
                </small>
              )}
            </div>
            <dl>
              <div>
                <dt>
                  {item.kind === 'normal' && item.days > 1
                    ? t('normal') + ' · ' + item.days + ' ' + t('days')
                    : t('daily')}
                </dt>
                <dd>{money(item.baseCents)}</dd>
              </div>
              {item.kind === 'holiday' && (
                <div>
                  <dt>
                    {t('surcharge')} ({config!.holidayPercent}%)
                  </dt>
                  <dd>{money(item.surchargeCents)}</dd>
                </div>
              )}
              <div>
                <dt>{t('serviceTotal')}</dt>
                <dd>{money(item.totalCents)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    ) : null;
  };
  const summary = (
    <div className="estimate-grand-total" aria-live="polite" aria-atomic="true">
      <span>{showTaxEstimate ? t('combinedTotal') : t('subtotalBeforeTax')}</span>
      {displayedTotal !== null ? (
        <output className="price-calculator-total">{money(displayedTotal)}</output>
      ) : (
        <strong className="estimate-pending-total">{pending}</strong>
      )}
      {draftLine.totalCents !== null && <p>{t('includesCurrent')}</p>}
      {!showTaxEstimate && !applyingPackage && (
        <p>
          {taxLocation?.status === 'matched' && !config?.estimateTax
            ? t('taxRulesPending')
            : t('taxPending')}
        </p>
      )}
    </div>
  );
  return (
    <section
      id="price-calculator"
      className="public-price-calculator"
      aria-labelledby="price-calculator-title"
    >
      <div className="estimate-entry">
        <PricingCalculatorArtwork />
        <div>
          <h2 id="price-calculator-title">{t('title')}</h2>
          <p>{t('intro')}</p>
          {!open && visit.totalCents !== null && (
            <p className="estimate-entry-total">
              {t('combinedTotal')}: <output>{money(visit.totalCents)}</output>
            </p>
          )}
          <Button
            type="button"
            onClick={() => {
              void trackActivity('estimate_open');
              setOpen(true);
            }}
          >
            <PricingServiceIcon kind="build" />
            {t('build')}
          </Button>
        </div>
      </div>
      {open && (
        <Modal
          title={t('title')}
          className="public-estimate-dialog workflow-dialog"
          onClose={() => setOpen(false)}
          header={summary}
        >
          <div className="estimate-dialog-content">
            <div className="estimate-form-scroll">
              <div className="estimate-pets">
                {[draft].map((pet) => {
                  const label = draftPetLabel;
                  const petLines = [draftLine];
                  const choices = listedEstimateServices(config, pet.species, pet.services[0].kind);
                  return (
                    <section key={pet.id} className="estimate-pet" aria-label={label}>
                      <label className="estimate-pet-choice">
                        {t('choosePet')}
                        <CustomSelect
                          aria-label={t('choosePet')}
                          value={selectedPetId}
                          onChange={(event) => {
                            const id = event.target.value;
                            setAdded('');
                            setSelectedPetId(id);
                            const pet = pets.find((item) => item.id === id);
                            setDraft(
                              pet
                                ? {
                                    ...pet,
                                    services: [newEstimateService('service-' + sequence.current++)],
                                  }
                                : newEstimatePet('pet-' + sequence.current++),
                            );
                          }}
                        >
                          <option value="">{t('newPet')}</option>
                          {pets.map((item, index) => (
                            <option key={item.id} value={item.id}>
                              {item.name.trim() || t('petNumber', { number: index + 1 })}
                            </option>
                          ))}
                        </CustomSelect>
                      </label>
                      {!selectedPetId && (
                        <div className="price-calculator-fields estimate-pet-fields">
                          <label>
                            {t('name')}
                            <input
                              id={'estimate-name-' + pet.id}
                              value={pet.name}
                              maxLength={80}
                              onChange={(event) =>
                                updatePet(pet.id, (current) => ({
                                  ...current,
                                  name: event.target.value,
                                }))
                              }
                            />
                          </label>
                          <label>
                            {t('pet')}
                            <CustomSelect
                              aria-label={t('pet')}
                              renderChoice={(value, label) => (
                                <span className="estimate-choice">
                                  <PriceCategoryArtwork
                                    species={value as 'dog' | 'cat' | 'rabbit'}
                                  />
                                  <span>{label}</span>
                                </span>
                              )}
                              value={pet.species}
                              onChange={(event) =>
                                updatePet(pet.id, (current) => ({
                                  ...current,
                                  species: event.target.value,
                                  services: current.services.map((service) => ({
                                    ...service,
                                    category: '',
                                    addonIds: [],
                                    coat: '',
                                  })),
                                }))
                              }
                            >
                              {['dog', 'cat', 'rabbit'].map((value) => (
                                <option key={value} value={value}>
                                  {speciesText(value)}
                                </option>
                              ))}
                            </CustomSelect>
                          </label>
                        </div>
                      )}
                      <div className="estimate-services">
                        {pet.services.map((service, serviceIndex) => {
                          const quote = petLines.find((line) => line.serviceId === service.id)!;
                          const errorField = !quote.issue
                            ? ''
                            : quote.issue === 'fill'
                              ? !pet.weight
                                ? 'weight'
                                : !service.arrival
                                  ? 'arrival'
                                  : 'pickup'
                              : ['weightInvalid', 'weightRequired'].includes(quote.issue)
                                ? 'weight'
                                : quote.issue === 'coatHelp'
                                  ? 'coat'
                                  : quote.issue === 'categoryHelp'
                                    ? 'category'
                                    : quote.issue === 'timeInvalid'
                                      ? !service.startTime
                                        ? 'startTime'
                                        : 'endTime'
                                      : ['dateInvalid', 'overlap'].includes(quote.issue)
                                        ? 'arrival'
                                        : 'service';
                          const message = quote.issue
                            ? issueMessage(pet, service, quote.issue)
                            : '';
                          const validationId = 'estimate-validation-' + service.id;
                          const validation = (field: string) => ({
                            'aria-invalid': errorField === field || undefined,
                            'aria-describedby': errorField === field ? validationId : undefined,
                          });
                          const feedback = (field: string) =>
                            errorField === field && config ? (
                              <small
                                id={validationId}
                                className="estimate-field-message"
                                role="status"
                              >
                                {message}
                              </small>
                            ) : null;

                          return (
                            <section
                              key={service.id}
                              className="estimate-service"
                              aria-label={t('serviceNumber', { number: serviceIndex + 1 })}
                            >
                              <header className="estimate-service-heading">
                                <h4>{t('serviceNumber', { number: serviceIndex + 1 })}</h4>
                              </header>
                              <div className="price-calculator-fields estimate-service-fields">
                                <label>
                                  {t('service')}
                                  <CustomSelect
                                    id={'estimate-service-' + service.id}
                                    aria-label={t('service')}
                                    renderChoice={(value, label) => (
                                      <span className="estimate-choice">
                                        <PricingServiceIcon kind={value} />
                                        <span>{label}</span>
                                      </span>
                                    )}
                                    {...validation('service')}
                                    value={service.kind}
                                    onChange={(event) =>
                                      updateService(pet.id, service.id, {
                                        kind: event.target.value as EstimateService['kind'],
                                        category: '',
                                        addonIds: [],
                                        coat: '',
                                        arrival: '',
                                        pickup: '',
                                        startTime: '',
                                        endTime: '',
                                      })
                                    }
                                  >
                                    <option value="boarding">{t('boarding')}</option>
                                    <option value="bath">{t('bath')}</option>
                                    <option value="grooming">{t('grooming')}</option>
                                    <option value="visit">
                                      {uiText('ui.marketingPages.dropInVisits')}
                                    </option>
                                    <option value="walk">
                                      {uiText('ui.marketingPages.dogWalking')}
                                    </option>
                                    <option value="training">{t('training')}</option>
                                    {listedEstimateServices(config, pet.species, 'other').length >
                                      0 && (
                                      <option value="other">
                                        {uiText('ui.publicPrices.other')}
                                      </option>
                                    )}
                                  </CustomSelect>
                                  {feedback('service')}
                                </label>
                                {(service.kind === 'boarding' ||
                                  (service.kind === 'grooming' && pet.species === 'dog')) &&
                                  (!selectedPetId || !existing?.weight) && (
                                    <>
                                      {' '}
                                      <label>
                                        {t('weight')}
                                        <input
                                          type="number"
                                          aria-label={t('weight')}
                                          {...validation('weight')}
                                          inputMode="decimal"
                                          min="0"
                                          step="any"
                                          value={pet.weight}
                                          onChange={(event) =>
                                            updatePet(pet.id, (current) => ({
                                              ...current,
                                              weight: event.target.value,
                                              preciseWeightLb: null,
                                            }))
                                          }
                                        />
                                        {feedback('weight')}
                                      </label>
                                      <label>
                                        {t('unit')}
                                        <CustomSelect
                                          aria-label={t('unit')}
                                          value={pet.unit}
                                          onChange={(event) =>
                                            updatePet(pet.id, (current) =>
                                              convertPublicWeight(
                                                current,
                                                event.target.value as 'lb' | 'kg',
                                              ),
                                            )
                                          }
                                        >
                                          <option value="lb">{t('pounds')}</option>
                                          <option value="kg">{t('kilos')}</option>
                                        </CustomSelect>
                                      </label>
                                    </>
                                  )}
                                {service.kind === 'grooming' && pet.species === 'dog' && (
                                  <label>
                                    {t('coat')}
                                    <CustomSelect
                                      aria-label={t('coat')}
                                      renderChoice={(value, label) => (
                                        <span className="estimate-choice">
                                          <CoatCueArtwork
                                            kind={value === 'curly' ? 'curly' : 'straight'}
                                          />
                                          {value === 'straight' && <CoatCueArtwork kind="wavy" />}
                                          <span>{label}</span>
                                        </span>
                                      )}
                                      {...validation('coat')}
                                      value={service.coat ?? ''}
                                      onChange={(event) =>
                                        updateService(pet.id, service.id, {
                                          coat: event.target.value as EstimateService['coat'],
                                        })
                                      }
                                    >
                                      <option value="">{t('chooseCoat')}</option>
                                      <option value="straight">{t('straight')}</option>
                                      <option value="curly">{t('curly')}</option>
                                    </CustomSelect>
                                    {feedback('coat')}
                                  </label>
                                )}
                                {!['boarding', 'grooming'].includes(service.kind) &&
                                  choices.length > 0 && (
                                    <label className="estimate-category">
                                      {t('category')}
                                      <CustomSelect
                                        aria-label={t('category')}
                                        {...validation('category')}
                                        value={service.category}
                                        disabled={!choices.length}
                                        onChange={(event) =>
                                          updateService(pet.id, service.id, {
                                            category: event.target.value,
                                          })
                                        }
                                      >
                                        <option value="">{t('choose')}</option>
                                        {choices.map((rate) => (
                                          <option key={rate.id} value={rate.id}>
                                            {priceName(rate, i18n.language)}
                                          </option>
                                        ))}
                                      </CustomSelect>
                                      {feedback('category')}
                                    </label>
                                  )}
                                {estimateServiceAddons(config, pet, service).length > 0 && (
                                  <fieldset className="estimate-addon-fields">
                                    <legend>{t('extras')}</legend>
                                    {estimateServiceAddons(config, pet, service).map((addon) => (
                                      <label key={addon.id}>
                                        <input
                                          type="checkbox"
                                          checked={(service.addonIds ?? []).includes(addon.id)}
                                          onChange={(event) =>
                                            updateService(pet.id, service.id, {
                                              addonIds: event.target.checked
                                                ? [...(service.addonIds ?? []), addon.id]
                                                : (service.addonIds ?? []).filter(
                                                    (id) => id !== addon.id,
                                                  ),
                                            })
                                          }
                                        />
                                        <span>
                                          {priceName(addon, i18n.language)
                                            .replace(/\+\s*(?:\$\s*[\d.,]+|[\d.,]+\s*USD)/gi, '')
                                            .replace(/^\+\s*|\s*·\s*$/g, '')
                                            .trim()}
                                        </span>
                                      </label>
                                    ))}
                                  </fieldset>
                                )}
                                <label>
                                  {t(service.kind === 'boarding' ? 'arrival' : 'startDate')}
                                  <CustomDateInput
                                    aria-label={t(
                                      service.kind === 'boarding' ? 'arrival' : 'startDate',
                                    )}
                                    placeholder="YYYY-MM-DD"
                                    {...validation('arrival')}
                                    value={service.arrival}
                                    onChange={(value) =>
                                      updateService(pet.id, service.id, {
                                        arrival: value,
                                        ...(service.kind !== 'boarding' ? { pickup: value } : {}),
                                      })
                                    }
                                  />
                                  {feedback('arrival')}
                                </label>
                                {service.kind === 'boarding' && (
                                  <label>
                                    {t(service.kind === 'boarding' ? 'pickup' : 'endDate')}
                                    <CustomDateInput
                                      aria-label={t(
                                        service.kind === 'boarding' ? 'pickup' : 'endDate',
                                      )}
                                      placeholder="YYYY-MM-DD"
                                      min={service.arrival || undefined}
                                      {...validation('pickup')}
                                      value={service.pickup}
                                      onChange={(value) =>
                                        updateService(pet.id, service.id, { pickup: value })
                                      }
                                    />
                                    {feedback('pickup')}
                                  </label>
                                )}
                                <label>
                                  {t('startTime')}
                                  <input
                                    type="time"
                                    aria-label={t('startTime')}
                                    {...validation('startTime')}
                                    value={service.startTime}
                                    onChange={(event) =>
                                      updateService(pet.id, service.id, {
                                        startTime: event.target.value,
                                      })
                                    }
                                  />
                                  {feedback('startTime')}
                                </label>
                                <label>
                                  {t('endTime')}
                                  <input
                                    type="time"
                                    aria-label={t('endTime')}
                                    {...validation('endTime')}
                                    value={service.endTime}
                                    onChange={(event) =>
                                      updateService(pet.id, service.id, {
                                        endTime: event.target.value,
                                      })
                                    }
                                  />
                                  {feedback('endTime')}
                                </label>
                              </div>
                              {quote.issue === 'noRate' && (
                                <a className="text-link" href="/contact/">
                                  {uiText('contact')} ↗
                                </a>
                              )}
                            </section>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
              <PublicHolidayList config={config} />
              <div hidden={!!config?.estimateTax && !config.estimateTax.useLocationRate}>
                <EstimateTaxLocation
                  onChange={setTaxLocation}
                  autoLocate={
                    !loading && (!config?.estimateTax || config.estimateTax.useLocationRate)
                  }
                />
              </div>
              <div className="estimate-dialog-actions">
                {added && (
                  <p className="estimate-add-confirmation" role="status">
                    {added}
                  </p>
                )}
                {!config && (
                  <div className="estimate-rate-recovery">
                    <p id="estimate-rates-message" role="status">
                      {loading ? uiText('ui.publicPrices.checking') : t('unavailable')}
                    </p>
                    {!loading && (
                      <Button type="button" variant="secondary" onClick={onRetryRates}>
                        {uiText('ui.workspace.retry')}
                      </Button>
                    )}
                  </div>
                )}
                {draftLine.issue && config && (
                  <p id="estimate-add-error" className="price-calculator-message" role="status">
                    {issueMessage(draft, draft.services[0], draftLine.issue)}
                  </p>
                )}
              </div>
              {packagePreview.picker}
              <p className="price-calculator-note">{t('estimateRules')}</p>
            </div>
            <aside
              className="estimate-live-receipt"
              aria-label={t('itemized')}
              aria-live="polite"
              tabIndex={-1}
            >
              {(!pets.length || hasDraftDetails) && (
                <div className="estimate-current-cost">
                  <div className="estimate-current-heading">
                    <h4>{t('currentService')}</h4>
                    <Button
                      id="estimate-add-pet"
                      type="button"
                      icon="plus"
                      className="estimate-add-button"
                      aria-label={t('addBundle')}
                      title={t('addBundle')}
                      onClick={addPet}
                      disabled={loading || draftLine.totalCents === null}
                      aria-describedby={
                        !config
                          ? 'estimate-rates-message'
                          : draftLine.issue
                            ? 'estimate-add-error'
                            : undefined
                      }
                    />
                  </div>
                  <p>{draftPetLabel}</p>
                  {draftLine.totalCents === null ? (
                    <p className="estimate-pending-item">{pending}</p>
                  ) : (
                    <dl>
                      <div>
                        <dt>
                          {draftLine.selected
                            ? priceName(draftLine.selected, i18n.language)
                            : t('boarding')}
                        </dt>
                        <dd>{money(draftLine.selected?.minCents ?? draftLine.totalCents!)}</dd>
                      </div>
                      {draftLine.addons.map((addon) => (
                        <div key={addon.id}>
                          <dt>{priceName(addon, i18n.language)}</dt>
                          <dd>{money(addon.minCents)}</dd>
                        </div>
                      ))}
                      <div>
                        <dt>{t('serviceTotal')}</dt>
                        <dd>
                          <output className="estimate-line-total">
                            {money(draftLine.totalCents)}
                          </output>
                        </dd>
                      </div>
                    </dl>
                  )}
                  {holidayItems(draftLine, draft.services[0].arrival)}
                </div>
              )}
              <h3>{t('itemized')}</h3>
              {running.totalCents !== null && (
                <dl className="estimate-tax-breakdown">
                  <div>
                    <dt>{t('subtotalBeforeTax')}</dt>
                    <dd>{money(tax.subtotalCents ?? running.totalCents)}</dd>
                  </div>
                  <div>
                    <dt>
                      {showPrepaidTax ? uiText('ui.packagePreview.taxOnPrepaid') : t('tax')}
                      {tax.configured && !showPrepaidTax
                        ? ' (' +
                          (tax.illustrative || config!.estimateTax!.useLocationRate
                            ? taxLocation!.percent
                            : config!.estimateTax!.percent) +
                          '%)'
                        : ''}
                    </dt>
                    <dd>
                      {showPrepaidTax
                        ? money(0)
                        : tax.taxCents === null
                          ? t('taxPending')
                          : money(tax.taxCents)}
                    </dd>
                  </div>
                  {showTaxEstimate && (
                    <div>
                      <dt>{t('combinedTotal')}</dt>
                      <dd>
                        {tax.totalCents === null ? t('quoteRequired') : money(tax.totalCents)}
                      </dd>
                    </div>
                  )}
                  {!showPrepaidTax && config?.estimateTax?.included && (
                    <div>
                      <dt>{t('includedTax')}</dt>
                    </div>
                  )}
                </dl>
              )}
              {packagePreview.result}

              {!pets.length && draftLine.totalCents === null && (
                <p className="estimate-receipt-empty">{t('emptyItems')}</p>
              )}
              {pets.map((pet, index) => (
                <div className="estimate-receipt-pet" key={pet.id}>
                  <h4>{pet.name.trim() || t('petNumber', { number: index + 1 })}</h4>
                  <p className="estimate-pet-meta">
                    {speciesText(pet.species)}
                    {pet.weight && (
                      <>
                        {' '}
                        · {pet.weight} {pet.unit}
                      </>
                    )}
                  </p>
                  <dl>
                    {pet.services.map((service) => {
                      const line = visit.lines.find(
                        (item) => item.serviceId === service.id && item.petId === pet.id,
                      )!;
                      return (
                        <div key={service.id}>
                          <dt>
                            {service.kind === 'boarding'
                              ? t('boarding')
                              : line.selected
                                ? priceName(line.selected, i18n.language)
                                : t('grooming')}
                            {line.addons.map((addon) => (
                              <small key={addon.id}>
                                {priceName(addon, i18n.language)} · {money(addon.minCents)}
                              </small>
                            ))}
                            {!line.issue && service.arrival && service.pickup && (
                              <small>
                                {date(service.arrival)} – {date(service.pickup)}
                              </small>
                            )}
                            {holidayItems(line, service.arrival)}
                          </dt>
                          <dd>
                            <span>{line.totalCents === null ? '—' : money(line.totalCents)}</span>
                            <IconButton
                              type="button"
                              aria-label={t('removeItem', {
                                name: pet.name.trim() || t('petNumber', { number: index + 1 }),
                                service:
                                  service.kind === 'boarding'
                                    ? t('boarding')
                                    : line.selected
                                      ? priceName(line.selected, i18n.language)
                                      : t('grooming'),
                              })}
                              onClick={() => removeItem(pet.id, service.id)}
                            >
                              <Icon name="close" />
                            </IconButton>
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </aside>
          </div>
        </Modal>
      )}
    </section>
  );
}
