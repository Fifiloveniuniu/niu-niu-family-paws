import { boardingRate, type PricingConfig } from './calculations.ts';
import { estimateBoarding } from './estimate.ts';
import supplied from './source-rates.json' with { type: 'json' };

export type EstimateService = {
  id: string;
  kind: 'boarding' | 'bath' | 'grooming' | 'extras' | 'other' | 'visit' | 'walk' | 'training';
  category: string;
  coat?: '' | 'straight' | 'curly';
  addonIds?: string[];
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
    coat: '',
    addonIds: [],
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
/** Supplied price3 grooming rows: choose the smallest published size that fits.
 * The source omits exactly 60 lb and straight/wavy coats above 60 lb; leave those unquoted.
 * IDs identify the supplied rows; customized prices still come from the live config.
 */
export function groomingEstimateRate(
  config: PricingConfig | null,
  pet: EstimatePet,
  service: EstimateService,
) {
  if (pet.species !== 'dog' || !service.coat) return undefined;
  const pounds = Math.round(publicWeightLb(pet) * 1e6) / 1e6;
  if (!pet.weight || !Number.isFinite(pounds) || pounds <= 0 || pounds > 10000) return undefined;
  const tiers = [
    [10, '4202068d-cc83-5b0b-9073-4613593e3253', 'e76fa86b-f263-5524-9614-ccf4f9d01e64'],
    [20, '037d9efb-1003-57cd-bce7-5eb87aa63dc7', 'e3888535-f1c8-5304-9cd3-99a6324276d2'],
    [40, '81ce0c19-229e-5d54-815b-d80cb23f56ab', '4ce46521-d748-5d07-9b59-7ad9bde520e8'],
    [60, '4e2c234a-0dab-5fdf-9ff9-227f37bd6230', 'b505918b-b8b2-5d6c-a146-9468ec19c79e'],
  ] as const;
  const tier = tiers.find(([limit]) => pounds < limit);
  const id = tier
    ? tier[service.coat === 'straight' ? 1 : 2]
    : pounds > 60 && service.coat === 'curly'
      ? 'ddc96194-7a89-552b-9d9d-a22e3a1085a3'
      : null;
  const original = supplied.find((rate) => rate.id === id);
  return listedEstimateServices(config, pet.species, 'grooming').find(
    (rate) => rate.id === id && rate.name === original?.name,
  );
}
export function estimateServiceAddons(
  config: PricingConfig | null,
  pet: EstimatePet,
  service: EstimateService,
) {
  if (!['bath', 'grooming'].includes(service.kind)) return [];
  const sources = service.kind === 'grooming' ? ['price3.jpg'] : ['price2.jpg', 'price4.jpg'];
  return listedEstimateServices(config, pet.species, 'extras').filter((rate) =>
    sources.includes(rate.source),
  );
}
export type EstimateIssue =
  | 'fill'
  | 'weightInvalid'
  | 'weightRequired'
  | 'coatHelp'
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
  const selected =
    service.kind === 'grooming'
      ? groomingEstimateRate(config, pet, service)
      : listedEstimateServices(config, pet.species, service.kind).find(
          (rate) => rate.id === service.category,
        );
  const allowedAddons = estimateServiceAddons(config, pet, service);
  const addonIds = [...new Set(service.addonIds ?? [])];
  const addons = allowedAddons.filter((rate) => addonIds.includes(rate.id));
  const grooming = service.kind === 'grooming' && pet.species === 'dog';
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
    : (service.kind === 'boarding' || grooming) && pet.weight && !weightValid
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
  if (config && grooming) {
    if (!weightValid) issue = pet.weight ? 'weightInvalid' : 'weightRequired';
    else if (!service.coat) issue = 'coatHelp';
    else if (!selected) issue = 'noRate';
  }
  if (!issue && addonIds.length !== addons.length) issue = 'noRate';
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
      : selected!.minCents + addons.reduce((sum, rate) => sum + rate.minCents, 0);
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
  const rateIds = issue ? [] : [...(rateId ? [rateId] : []), ...addons.map((rate) => rate.id)];
  return { issue, totalCents, rateId, rateIds, boarding, selected, addons, holidayDates };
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
    rateIds: [...new Set(lines.flatMap((line) => line.rateIds))],
  };
}
