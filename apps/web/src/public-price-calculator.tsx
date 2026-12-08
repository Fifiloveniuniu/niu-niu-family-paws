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
  listedEstimateServices,
  newEstimatePet,
  newEstimateService,
  type EstimatePet,
  type EstimateService,
} from '../../../packages/pricing/public-estimate';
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
  onRateChange: (ids: string[]) => void;
}) {
  const { i18n } = useTranslation();
  const t = (key: string, values: Record<string, unknown> = {}) =>
    uiText('ui.publicCalculator.' + key, values);
  const [open, setOpen] = useState(false);
  const [pets, setPets] = useState<EstimatePet[]>(() => [newEstimatePet('pet-1')]);
  const sequence = useRef(2);
  const visit = estimatePublicVisit(config, pets);
  const rateKey = visit.rateIds.join('|');
  useEffect(() => {
    onRateChange(visit.rateIds);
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
  const updatePet = (id: string, update: (pet: EstimatePet) => EstimatePet) =>
    setPets((current) => current.map((pet) => (pet.id === id ? update(pet) : pet)));
  const updateService = (petId: string, id: string, patch: Partial<EstimateService>) =>
    updatePet(petId, (pet) => ({
      ...pet,
      services: pet.services.map((service) =>
        service.id === id ? { ...service, ...patch } : service,
      ),
    }));
  const focus = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());
  const addPet = () => {
    const id = 'pet-' + sequence.current++;
    setPets((current) => [...current, newEstimatePet(id)]);
    focus('estimate-name-' + id);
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
        <div>
          <h2 id="price-calculator-title">
            <MarketingDetailIcon kind="tag" />
            {t('title')}
          </h2>
          <p>{t('intro')}</p>
          {!open && visit.totalCents !== null && (
            <p className="estimate-entry-total">
              {t('combinedTotal')}: <output>{money(visit.totalCents)}</output>
            </p>
          )}
          <Button type="button" onClick={() => setOpen(true)}>
            {t('build')}
          </Button>
        </div>
        <PricingCalculatorArtwork />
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
                {pets.map((pet, petIndex) => {
                  const label = pet.name.trim() || t('petNumber', { number: petIndex + 1 });
                  const petLines = visit.lines.filter((line) => line.petId === pet.id);
                  const subtotal = petLines.every((line) => line.totalCents !== null)
                    ? petLines.reduce((sum, line) => sum + line.totalCents!, 0)
                    : null;
                  const choices = listedEstimateServices(config, pet.species);
                  return (
                    <section
                      key={pet.id}
                      className="estimate-pet"
                      aria-labelledby={'estimate-title-' + pet.id}
                    >
                      <header className="estimate-pet-heading">
                        <h3 id={'estimate-title-' + pet.id}>{label}</h3>
                        <div>
                          {subtotal !== null && (
                            <span>
                              {t('subtotal')}: {money(subtotal)}
                            </span>
                          )}
                          {pets.length > 1 && (
                            <IconButton
                              type="button"
                              aria-label={t('removePet', { name: label })}
                              title={t('removePet', { name: label })}
                              onClick={() => {
                                setPets((current) => current.filter((item) => item.id !== pet.id));
                                focus('estimate-add-pet');
                              }}
                            >
                              <Icon name="close" />
                            </IconButton>
                          )}
                        </div>
                      </header>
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
                                convertPublicWeight(current, event.target.value as 'lb' | 'kg'),
                              )
                            }
                          >
                            <option value="lb">{t('pounds')}</option>
                            <option value="kg">{t('kilos')}</option>
                          </CustomSelect>
                        </label>
                      </div>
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
                                <div>
                                  {quote.totalCents !== null && (
                                    <output aria-live="off" className="estimate-line-total">
                                      {money(quote.totalCents)}
                                    </output>
                                  )}
                                  {pet.services.length > 1 && (
                                    <IconButton
                                      type="button"
                                      aria-label={t('removeService', { number: serviceIndex + 1 })}
                                      title={t('removeService', { number: serviceIndex + 1 })}
                                      onClick={() => {
                                        updatePet(pet.id, (current) => ({
                                          ...current,
                                          services: current.services.filter(
                                            (item) => item.id !== service.id,
                                          ),
                                        }));
                                        focus('estimate-add-service-' + pet.id);
                                      }}
                                    >
                                      <Icon name="close" />
                                    </IconButton>
                                  )}
                                </div>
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
                                      })
                                    }
                                  >
                                    <option value="boarding">{t('boarding')}</option>
                                    <option value="grooming">{t('grooming')}</option>
                                  </CustomSelect>
                                </label>
                                {service.kind === 'grooming' && (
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
                                        ...(service.kind === 'grooming' && !service.pickup
                                          ? { pickup: value }
                                          : {}),
                                      })
                                    }
                                  />
                                </label>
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
                                <p className="price-calculator-message">{t(quote.issue)}</p>
                              )}
                              {!quote.issue && quote.boarding && (
                                <dl className="estimate-breakdown">
                                  <div>
                                    <dt>{t('daily')}</dt>
                                    <dd>{money(quote.boarding.dailyCents!)}</dd>
                                  </div>
                                  <div>
                                    <dt>{t('normal')}</dt>
                                    <dd>
                                      {quote.boarding.normalDays} {t('days')} ·{' '}
                                      {money(quote.boarding.normalCents!)}
                                    </dd>
                                  </div>
                                  {quote.boarding.holidayDays > 0 && (
                                    <>
                                      <div>
                                        <dt>{t('holiday')}</dt>
                                        <dd>
                                          {quote.boarding.holidayDays} {t('days')} ·{' '}
                                          {money(quote.boarding.holidayCents!)}
                                        </dd>
                                      </div>
                                      <div>
                                        <dt>{t('surcharge')}</dt>
                                        <dd>
                                          {config!.holidayPercent}% ·{' '}
                                          {money(quote.boarding.surchargeCents!)}
                                        </dd>
                                      </div>
                                    </>
                                  )}
                                </dl>
                              )}
                              {!quote.issue && quote.holidayDates.length > 0 && (
                                <p className="price-calculator-holidays">
                                  <Icon name="calendar" />
                                  {t('holiday')}: {quote.holidayDates.map(date).join(' · ')}
                                </p>
                              )}
                            </section>
                          );
                        })}
                      </div>
                      <Button
                        id={'estimate-add-service-' + pet.id}
                        variant="secondary"
                        type="button"
                        icon="plus"
                        onClick={() => {
                          const id = 'service-' + sequence.current++;
                          updatePet(pet.id, (current) => ({
                            ...current,
                            services: [...current.services, newEstimateService(id)],
                          }));
                          focus('estimate-service-' + id);
                        }}
                      >
                        {t('addService')}
                      </Button>
                    </section>
                  );
                })}
              </div>
              <div className="estimate-dialog-actions">
                <Button
                  id="estimate-add-pet"
                  variant="secondary"
                  type="button"
                  icon="plus"
                  onClick={addPet}
                >
                  {t('addPet')}
                </Button>
                <Button type="button" onClick={() => setOpen(false)}>
                  {t('done')}
                </Button>
              </div>
              <p className="price-calculator-note">{t('estimateRules')}</p>
            </div>
            <aside className="estimate-live-receipt" aria-label={t('itemized')}>
              <h3>{t('itemized')}</h3>
              {pets.map((pet, index) => (
                <div className="estimate-receipt-pet" key={pet.id}>
                  <h4>{pet.name.trim() || t('petNumber', { number: index + 1 })}</h4>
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
                          <dd>{line.totalCents === null ? '—' : money(line.totalCents)}</dd>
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
