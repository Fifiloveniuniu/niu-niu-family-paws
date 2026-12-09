import type { Firestore } from 'firebase-admin/firestore';
import {
  holidayGroupKey,
  type HolidayCatalog,
  type HolidayGroup,
} from '../../../packages/pricing/holiday-catalog.ts';
import reference from '../../../packages/pricing/reference-holidays.json' with { type: 'json' };
export function holidayCatalogStore(db: Firestore) {
  return {
    async read(year: number): Promise<HolidayCatalog> {
      const [index, record] = await Promise.all([
        db.doc('configuration/holidayCatalog').get(),
        db.doc('configuration/holidayCatalog/years/' + year).get(),
      ]);
      const saved =
        record.exists && Array.isArray(record.data()?.groups)
          ? (record.data()!.groups as HolidayGroup[])
          : [];
      const bundled = (reference.catalogs.find((catalog) => catalog.year === year)?.groups ??
        []) as HolidayGroup[];
      const groups = [
        ...saved,
        ...bundled.filter(
          (group) => !saved.some((item) => holidayGroupKey(item) === holidayGroupKey(group)),
        ),
      ];
      return {
        year,
        years: [...new Set([...(index.data()?.years ?? []), ...reference.years])].sort(),
        groups,
        available: groups.length > 0,
      };
    },
  };
}
