import type { FastifyInstance } from 'fastify';
import type {
  TaxLocationInput,
  TaxLocationResult,
} from '../../../packages/pricing/tax-location.ts';
const source = 'https://services.maps.cdtfa.ca.gov/';
export type TaxLookup = (input: TaxLocationInput) => Promise<TaxLocationResult>;
export function taxLookupService(read: typeof fetch = fetch): TaxLookup {
  const cache = new Map<string, { expires: number; value: TaxLocationResult }>();
  const pending = (
    status: TaxLocationResult['status'],
    approximate: boolean,
    zip?: string,
  ): TaxLocationResult => ({ status, percent: null, approximate, source, ...(zip ? { zip } : {}) });
  const json = async (url: string) => {
    const response = await read(url, { signal: AbortSignal.timeout(6000), redirect: 'error' });
    if (!response.ok) throw Error(response.status === 404 ? 'not_found' : 'Lookup unavailable');
    return response.json();
  };
  async function at(latitude: number, longitude: number) {
    const value = await json(
      source +
        'api/taxrate/GetRateByLngLat?' +
        new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) }),
    );
    if (!Array.isArray(value.taxRateInfo) || !value.taxRateInfo.length)
      return { status: 'unsupported' as const, percent: null };
    const rates = value.taxRateInfo.map((row: { rate: unknown }) => row.rate);
    if (
      rates.some(
        (rate: unknown) =>
          typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0 || rate > 1,
      )
    )
      throw Error('Invalid provider data');
    const unique = [...new Set<number>(rates)];
    if (unique.length !== 1) return { status: 'ambiguous' as const, percent: null };
    return {
      status: 'matched' as const,
      percent: Math.round(unique[0] * 100000) / 1000,
      jurisdiction: [
        ...new Set(
          value.taxRateInfo.map((row: { jurisdiction?: string }) =>
            String(row.jurisdiction ?? '').slice(0, 80),
          ),
        ),
      ]
        .join(' / ')
        .slice(0, 160),
    };
  }
  async function zipAt(latitude: number, longitude: number) {
    const value = await json(
      'https://geocoding.geo.census.gov/geocoder/geographies/coordinates?' +
        new URLSearchParams({
          x: String(longitude),
          y: String(latitude),
          benchmark: 'Public_AR_Current',
          vintage: 'Current_Current',
          layers: '2',
          format: 'json',
        }),
    );
    const zip = value.result?.geographies?.['2020 Census ZIP Code Tabulation Areas']?.[0]?.GEOID;
    return typeof zip === 'string' && /^\d{5}$/.test(zip) ? zip : undefined;
  }
  return async (input) => {
    const zip = 'zip' in input ? input.zip.slice(0, 5) : undefined;
    if (zip) {
      const saved = cache.get(zip);
      if (saved && saved.expires > Date.now()) return saved.value;
    }
    try {
      let result: TaxLocationResult;
      if (zip) {
        const area = await json('https://api.zippopotam.us/us/' + zip);
        if (
          !Array.isArray(area.places) ||
          !area.places.length ||
          area.places.length > 4 ||
          area.places.some((place: Record<string, string>) => place['state abbreviation'] !== 'CA')
        )
          return pending('unsupported', true, zip);
        const points = area.places.map((place: Record<string, string>) => ({
          latitude: Number(place.latitude),
          longitude: Number(place.longitude),
        }));
        if (
          points.some(
            (p: { latitude: number; longitude: number }) =>
              !Number.isFinite(p.latitude) ||
              !Number.isFinite(p.longitude) ||
              p.latitude < 32 ||
              p.latitude > 43 ||
              p.longitude < -125 ||
              p.longitude > -113,
          )
        )
          return pending('unsupported', true, zip);
        const matches = await Promise.all(
          points.map((p: { latitude: number; longitude: number }) => at(p.latitude, p.longitude)),
        );
        const rates = [...new Set(matches.map((match) => match.percent))];
        if (matches.some((match) => match.status !== 'matched') || rates.length !== 1)
          result = pending(
            matches.some((match) => match.status === 'ambiguous') || rates.length > 1
              ? 'ambiguous'
              : 'unsupported',
            true,
            zip,
          );
        else result = { ...matches[0], approximate: true, source, zip };
      } else {
        const point = input as { latitude: number; longitude: number };
        if (
          point.latitude < 32 ||
          point.latitude > 43 ||
          point.longitude < -125 ||
          point.longitude > -113
        )
          return pending('unsupported', false);
        const [rate, locatedZip] = await Promise.allSettled([
          at(point.latitude, point.longitude),
          zipAt(point.latitude, point.longitude),
        ]);
        result = {
          ...(rate.status === 'fulfilled' ? rate.value : pending('unavailable', false)),
          approximate: false,
          source,
          ...(locatedZip.status === 'fulfilled' && locatedZip.value
            ? { zip: locatedZip.value }
            : {}),
        };
      }
      if (zip && result.status === 'matched') {
        if (cache.size >= 500) cache.delete(cache.keys().next().value!);
        cache.set(zip, { expires: Date.now() + 1800000, value: result });
      }
      return result;
    } catch (error) {
      return pending(
        error instanceof Error && error.message === 'not_found' ? 'unsupported' : 'unavailable',
        !!zip,
        zip,
      );
    }
  };
}
export function taxLocationRoutes(app: FastifyInstance, lookup: TaxLookup) {
  app.post<{ Body: TaxLocationInput }>(
    '/api/public/tax-location',
    {
      bodyLimit: 1024,
      config: { rateLimit: { max: 30, timeWindow: 60000 } },
      schema: {
        body: {
          oneOf: [
            {
              type: 'object',
              additionalProperties: false,
              required: ['zip'],
              properties: { zip: { type: 'string', pattern: '^[0-9]{5}(-[0-9]{4})?$' } },
            },
            {
              type: 'object',
              additionalProperties: false,
              required: ['latitude', 'longitude'],
              properties: {
                latitude: { type: 'number', minimum: -90, maximum: 90 },
                longitude: { type: 'number', minimum: -180, maximum: 180 },
              },
            },
          ],
        },
      },
    },
    (request) => lookup(request.body),
  );
}
