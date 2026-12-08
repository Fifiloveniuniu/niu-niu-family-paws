import { boardingRate, type PricingConfig } from './calculations.ts';
import { estimateBoarding } from './estimate.ts';

export type EstimateService = {
  id: string;
  kind: 'boarding' | 'bath' | 'grooming' | 'extras' | 'other' | 'visit' | 'walk' | 'training';
  category: string;
  arrival: string;
  pickup: string;
  startTime: string;
  endTime: string;
};
export type EstimatePet = {
  id: string;
  name: string;
  species: string;
  weight: string;
  unit: 'lb' | 'kg';
  preciseWeightLb: number | null;
  services: EstimateService[];
};
export function newEstimateService(id: string): EstimateService {
  return {
    id,
    kind: 'boarding',
    category: '',
    arrival: '',
    pickup: '',
    startTime: '',
    endTime: '',
  };
}
export function newEstimatePet(id: string): EstimatePet {
  return {
    id,
    name: '',
    species: 'dog',
    weight: '',
    unit: 'lb',
    preciseWeightLb: null,
    services: [newEstimateService(id + '-service')],
  };
}
export function publicWeightLb(pet: EstimatePet) {
  return (
    pet.preciseWeightLb ??
    (pet.unit === 'lb' ? Number(pet.weight) : Number(pet.weight) * 2.2046226218)
  );
}
export function convertPublicWeight(pet: EstimatePet, unit: 'lb' | 'kg'): EstimatePet {
  const pounds = publicWeightLb(pet);
  return pet.weight && Number.isFinite(pounds) && pounds > 0 && pounds <= 10000
    ? {
        ...pet,
        unit,
        preciseWeightLb: pounds,
        weight: String(Number((unit === 'lb' ? pounds : pounds / 2.2046226218).toFixed(6))),
      }
    : { ...pet, unit };
}
export function listedEstimateServices(
  config: PricingConfig | null,
  species: string,
  kind?: EstimateService['kind'],
) {
  return (
    config?.rates.filter(
      (rate) =>
        rate.active &&
        ['service', 'addon'].includes(rate.kind) &&
        rate.species === species &&
        rate.minCents === rate.maxCents &&
        (!kind ||
          (kind === 'extras'
            ? rate.kind === 'addon'
            : kind === 'bath'
              ? rate.kind === 'service' && ['price2.jpg', 'price4.jpg'].includes(rate.source)
              : kind === 'grooming'
                ? rate.kind === 'service' && rate.source === 'price3.jpg'
                : kind === 'other'
                  ? rate.kind === 'service' &&
                    !['price2.jpg', 'price3.jpg', 'price4.jpg'].includes(rate.source)
                  : false)),
    ) ?? []
  );
}
function validDates(first: string, last: string) {
  const parse = (value: string) => {
    const at = Date.parse(value + 'T00:00:00Z');
    return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(at) &&
      new Date(at).toISOString().slice(0, 10) === value
      ? at
      : NaN;
  };
  const days = (parse(last) - parse(first)) / 86400000 + 1;
  return Number.isInteger(days) && days > 0 && days <= 367;
}
export type EstimateIssue =
  | 'fill'
  | 'weightInvalid'
  | 'dateInvalid'
  | 'timeInvalid'
  | 'noRate'
  | 'categoryHelp'
  | 'unavailable'
  | 'overlap';
/** A read-only quote. Preferred times never introduce an hourly rate or reserve resources. */
export function estimatePublicService(
  config: PricingConfig | null,
  pet: EstimatePet,
  service: EstimateService,
) {
  const pounds = publicWeightLb(pet);
  const weightValid =
    pet.weight !== '' &&
    Number.isFinite(Number(pet.weight)) &&
    Number(pet.weight) > 0 &&
    Number.isFinite(pounds) &&
    pounds > 0 &&
    pounds <= 10000;
  const datesEntered = !!(
    service.arrival ||
    service.pickup ||
    service.startTime ||
    service.endTime
  );
  const datesValid = validDates(service.arrival, service.pickup);
  const timeEntered = !!(service.startTime || service.endTime);
  const timeValid =
    !timeEntered ||
    (/^([01]\d|2[0-3]):[0-5]\d$/.test(service.startTime) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(service.endTime) &&
      (service.arrival < service.pickup || service.startTime <= service.endTime));
  const selected = listedEstimateServices(config, pet.species, service.kind).find(
    (rate) => rate.id === service.category,
  );
  const boarding =
    config && service.kind === 'boarding' && weightValid && datesValid
      ? estimateBoarding(
          config,
          pet.species,
          pounds / 2.2046226218,
          service.arrival,
          service.pickup,
        )
      : null;
  let issue: EstimateIssue | null = !config
    ? 'unavailable'
    : service.kind === 'boarding' && pet.weight && !weightValid
      ? 'weightInvalid'
      : service.kind === 'boarding' && (!pet.weight || !service.arrival || !service.pickup)
        ? 'fill'
        : (service.kind === 'boarding' || datesEntered) && !datesValid
          ? 'dateInvalid'
          : !timeValid
            ? 'timeInvalid'
            : service.kind === 'boarding' && boarding?.totalCents == null
              ? 'noRate'
              : service.kind !== 'boarding' &&
                  !listedEstimateServices(config, pet.species, service.kind).length
                ? 'noRate'
                : service.kind !== 'boarding' && !selected
                  ? 'categoryHelp'
                  : null;
  // Overlapping inclusive boarding dates would count the same pet/day twice.
  if (
    !issue &&
    service.kind === 'boarding' &&
    pet.services.some(
      (other) =>
        other.id !== service.id &&
        other.kind === 'boarding' &&
        validDates(other.arrival, other.pickup) &&
        other.arrival <= service.pickup &&
        other.pickup >= service.arrival,
    )
  )
    issue = 'overlap';
  const totalCents = issue
    ? null
    : service.kind === 'boarding'
      ? boarding!.totalCents
      : selected!.minCents;
  const rateId =
    issue || !config
      ? null
      : service.kind === 'boarding'
        ? (boardingRate(config.rates, pet.species, Math.round(pounds * 1e6) / 1e6)?.rate.id ?? null)
        : selected!.id;
  const holidayDates =
    boarding && config
      ? [...new Set(config.holidays)]
          .filter((day) => day >= service.arrival && day <= service.pickup)
          .sort()
      : [];
  return { issue, totalCents, rateId, boarding, selected, holidayDates };
}
export function estimatePublicVisit(config: PricingConfig | null, pets: EstimatePet[]) {
  const lines = pets.flatMap((pet) =>
    pet.services.map((service) => ({
      petId: pet.id,
      serviceId: service.id,
      ...estimatePublicService(config, pet, service),
    })),
  );
  const complete = lines.length > 0 && lines.every((line) => line.totalCents !== null);
  const sum = lines.reduce((total, line) => total + (line.totalCents ?? 0), 0);
  return {
    lines,
    totalCents: complete && Number.isSafeInteger(sum) ? sum : null,
    rateIds: [...new Set(lines.flatMap((line) => (line.rateId ? [line.rateId] : [])))],
  };
}
