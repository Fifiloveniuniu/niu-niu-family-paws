import type { PricingConfig } from './calculations.ts';
import type { EstimatePet } from './public-estimate.ts';
import { estimatePublicVisit } from './public-estimate.ts';
export type EstimateTax = NonNullable<PricingConfig['estimateTax']>;
/** Display-only estimate: never posts tax, charges cards, or changes account balances. */
export function estimateVisitTax(
  config: PricingConfig | null,
  pets: EstimatePet[],
  locationPercent?: number | null,
) {
  const visit = estimatePublicVisit(config, pets);
  const policy = config?.estimateTax;
  const tax = policy?.useLocationRate
    ? typeof locationPercent === 'number' &&
      Number.isFinite(locationPercent) &&
      locationPercent >= 0 &&
      locationPercent <= 100
      ? { ...policy, percent: locationPercent }
      : null
    : policy;
  if (visit.totalCents === null)
    return { subtotalCents: null, taxCents: null, totalCents: null, configured: !!tax };
  if (!tax)
    return { subtotalCents: visit.totalCents, taxCents: null, totalCents: null, configured: false };
  const taxable = visit.lines.reduce(
    (sum, line) =>
      sum +
      (line.boarding && line.rateId && tax.taxableRateIds.includes(line.rateId)
        ? (line.boarding.totalCents ?? 0)
        : line.selected && tax.taxableRateIds.includes(line.selected.id)
          ? line.selected.minCents
          : 0) +
      line.addons.reduce(
        (n, addon) => n + (tax.taxableRateIds.includes(addon.id) ? addon.minCents : 0),
        0,
      ),
    0,
  );
  const percentage = BigInt(Math.round(tax.percent * 1000));
  const denominator = 100000n + (tax.included ? percentage : 0n);
  const numerator = BigInt(taxable) * percentage;
  const cents = Number(
    (numerator + (tax.rounding === 'nearest' ? denominator / 2n : 0n)) / denominator,
  );
  const totalCents = visit.totalCents + (tax.included ? 0 : cents);
  if (!Number.isSafeInteger(totalCents))
    return { subtotalCents: visit.totalCents, taxCents: null, totalCents: null, configured: true };
  return {
    subtotalCents: visit.totalCents - (tax.included ? cents : 0),
    taxCents: cents,
    totalCents,
    configured: true,
  };
}

/** An illustrative location estimate until the owner saves a service-specific tax policy. */
export function estimateLocationTaxPreview(
  config: PricingConfig | null,
  pets: EstimatePet[],
  locationPercent?: number | null,
) {
  const illustrative =
    !!config &&
    !config.estimateTax &&
    typeof locationPercent === 'number' &&
    Number.isFinite(locationPercent) &&
    locationPercent >= 0 &&
    locationPercent <= 100;
  const previewConfig = illustrative
    ? {
        ...config,
        estimateTax: {
          percent: 0,
          included: false,
          useLocationRate: true,
          rounding: 'nearest' as const,
          taxableRateIds: config.rates.filter((rate) => rate.active).map((rate) => rate.id),
        },
      }
    : config;
  return { ...estimateVisitTax(previewConfig, pets, locationPercent), illustrative };
}
