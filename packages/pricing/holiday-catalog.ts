export type HolidayGroup = {
  complete: boolean;
  entries: { key: string; date: string; tentative?: boolean }[];
  sources: string[];
} & (
  | { country: 'US' | 'CN' | 'IN' | 'KR' | 'VN' | 'MX'; religion?: never }
  | { religion: 'jewish'; country?: never }
);
export const holidayGroupKey = (group: HolidayGroup) =>
  group.country ? 'country.' + group.country : 'religion.' + group.religion;
export type HolidayCatalog = {
  year: number;
  years: number[];
  groups: HolidayGroup[];
  available: boolean;
};
