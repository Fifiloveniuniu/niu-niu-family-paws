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
import { priceName } from './price-label';
import { PricingCalculatorArtwork } from './marketing-page-artwork';

export default function PublicPriceCalculator({
  config,
  loading,
  onRateChange,
}: {
  config: PricingConfig | null;
  loading: boolean;
  onRateChange: (ids: string[]) => void;
}) {
  const { i18n } = useTranslation();
  const t = (key: string, values: Record<string, unknown> = {}) =>
    uiText('ui.publicCalculator.' + key, values);
  const [open, setOpen] = useState(false);
  const [pets, setPets] = useState<EstimatePet[]>([]);
  const [draft, setDraft] = useState<EstimatePet>(() => newEstimatePet('pet-1'));
  const [selectedPetId, setSelectedPetId] = useState('');
  const [addAttempted, setAddAttempted] = useState(false);
  const sequence = useRef(2);
  const visit = estimatePublicVisit(config, pets);
  const existing = pets.find((pet) => pet.id === selectedPetId);
  const draftVisit = estimatePublicVisit(config, [
    { ...draft, services: [...(existing?.services ?? []), ...draft.services] },
  ]);
  const draftLine = draftVisit.lines.find((line) => line.serviceId === draft.services[0].id)!;
  const rateIds = [...new Set([...visit.rateIds, ...draftLine.rateIds])];
  const rateKey = rateIds.join('|');
  useEffect(() => {
    onRateChange(rateIds);
  }, [rateKey, onRateChange]);
  const money = (cents: number) =>
    new Intl.NumberFormat(localeFor(i18n.language), {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  const date = (day: string) =>
    new Intl.DateTimeFormat(localeFor(i18n.language), {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(day + 'T00:00:00Z'));
  const updatePet = (_id: string, update: (pet: EstimatePet) => EstimatePet) => setDraft(update);
  const updateService = (_petId: string, id: string, patch: Partial<EstimateService>) =>
    setDraft((pet) => ({
      ...pet,
      services: pet.services.map((service) =>
        service.id === id ? { ...service, ...patch } : service,
      ),
    }));
  const addPet = () => {
    if (draftLine.totalCents === null) {
      setAddAttempted(true);
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('#estimate-add-error')?.focus();
      });
      return;
    }
    setAddAttempted(false);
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
        if (receipt) receipt.scrollTop = receipt.scrollHeight;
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
  const status = !config
    ? loading
      ? uiText('ui.publicPrices.checking')
      : t('unavailable')
    : visit.totalCents === null
      ? t('completeAll')
      : null;
  const summary = (
    <div className="estimate-grand-total" aria-live="polite" aria-atomic="true">
      <span>{t('combinedTotal')}</span>
      {visit.totalCents !== null ? (
        <output className="price-calculator-total">{money(visit.totalCents)}</output>
      ) : (
        <strong>—</strong>
      )}
      {status && <p>{status}</p>}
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
                {[draft].map((pet, petIndex) => {
                  const label = pet.name.trim() || t('petNumber', { number: petIndex + 1 });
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
                                  </label>
                                )}
                                {!['boarding', 'grooming'].includes(service.kind) &&
                                  choices.length > 0 && (
                                    <label className="estimate-category">
                                      {t('category')}
                                      <CustomSelect
                                        aria-label={t('category')}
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
                                    value={service.arrival}
                                    onChange={(value) =>
                                      updateService(pet.id, service.id, {
                                        arrival: value,
                                        ...(service.kind !== 'boarding' ? { pickup: value } : {}),
                                      })
                                    }
                                  />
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
                                      value={service.pickup}
                                      onChange={(value) =>
                                        updateService(pet.id, service.id, { pickup: value })
                                      }
                                    />
                                  </label>
                                )}
                                <label>
                                  {t('startTime')}
                                  <input
                                    type="time"
                                    value={service.startTime}
                                    onChange={(event) =>
                                      updateService(pet.id, service.id, {
                                        startTime: event.target.value,
                                      })
                                    }
                                  />
                                </label>
                                <label>
                                  {t('endTime')}
                                  <input
                                    type="time"
                                    value={service.endTime}
                                    onChange={(event) =>
                                      updateService(pet.id, service.id, {
                                        endTime: event.target.value,
                                      })
                                    }
                                  />
                                </label>
                              </div>
                              {config && quote.issue && (
                                <p className="price-calculator-message">
                                  {t(
                                    quote.issue === 'fill' && selectedPetId && pet.weight
                                      ? 'fillDates'
                                      : quote.issue,
                                  )}
                                </p>
                              )}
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
              <div className="estimate-dialog-actions">
                <Button
                  id="estimate-add-pet"
                  type="button"
                  icon="plus"
                  onClick={addPet}
                  aria-describedby={
                    addAttempted && draftLine.issue ? 'estimate-add-error' : undefined
                  }
                >
                  {t('addBundle')}
                </Button>
                {addAttempted && draftLine.issue && (
                  <p
                    id="estimate-add-error"
                    className="price-calculator-message"
                    role="alert"
                    tabIndex={-1}
                  >
                    {t(
                      draftLine.issue === 'fill' && selectedPetId && draft.weight
                        ? 'fillDates'
                        : draftLine.issue,
                    )}
                  </p>
                )}
              </div>
              <p className="price-calculator-note">{t('estimateRules')}</p>
            </div>
            <aside
              className="estimate-live-receipt"
              aria-label={t('itemized')}
              aria-live="polite"
              tabIndex={-1}
            >
              <h3>{t('itemized')}</h3>
              {draftLine.totalCents !== null && (
                <div className="estimate-current-cost">
                  <h4>{t('currentService')}</h4>
                  <p>{draft.name.trim() || t('petNumber', { number: pets.length + 1 })}</p>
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
                  {!draftLine.issue && draftLine.boarding && (
                    <dl className="estimate-breakdown">
                      <div>
                        <dt>{t('daily')}</dt>
                        <dd>{money(draftLine.boarding.dailyCents!)}</dd>
                      </div>
                      <div>
                        <dt>{t('normal')}</dt>
                        <dd>
                          {draftLine.boarding.normalDays} {t('days')} ·{' '}
                          {money(draftLine.boarding.normalCents!)}
                        </dd>
                      </div>
                      {draftLine.boarding.holidayDays > 0 && (
                        <>
                          <div>
                            <dt>{t('holiday')}</dt>
                            <dd>
                              {draftLine.boarding.holidayDays} {t('days')} ·{' '}
                              {money(draftLine.boarding.holidayCents!)}
                            </dd>
                          </div>
                          <div>
                            <dt>{t('surcharge')}</dt>
                            <dd>
                              {config!.holidayPercent}% ·{' '}
                              {money(draftLine.boarding.surchargeCents!)}
                            </dd>
                          </div>
                        </>
                      )}
                    </dl>
                  )}
                  {!draftLine.issue && draftLine.holidayDates.length > 0 && (
                    <p className="price-calculator-holidays">
                      <Icon name="calendar" />
                      {t('holiday')}: {draftLine.holidayDates.map(date).join(' · ')}
                    </p>
                  )}
                </div>
              )}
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
                            {line.boarding && !line.issue && (
                              <small>
                                {line.boarding.days} {t('days')} ×{' '}
                                {money(line.boarding.dailyCents!)}
                                {line.boarding.surchargeCents! > 0 && (
                                  <>
                                    {' '}
                                    + {money(line.boarding.surchargeCents!)} {t('surcharge')}
                                  </>
                                )}
                              </small>
                            )}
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
