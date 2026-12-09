import React from 'react';
import type { PricingConfig } from '../../../packages/pricing/calculations';
import type { HolidayCatalog } from '../../../packages/pricing/holiday-catalog';
import { useTranslation } from 'react-i18next';
import { uiText, localeFor } from './i18n';
import Button from './button';
import Modal from './modal';
import CustomSelect from './custom-select';
import { PricingServiceIcon } from './marketing-page-artwork';
export default function PublicHolidayList({ config }: { config: PricingConfig | null }) {
  const { i18n } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [year, setYear] = React.useState(String(new Date().getFullYear()));
  const [catalogs, setCatalogs] = React.useState<Record<string, HolidayCatalog | null>>({});
  const dates = [...new Set(config?.holidays ?? [])].sort();
  const years = [...new Set(dates.map((day) => day.slice(0, 4)))];
  const selected = years.includes(year) ? year : (years[0] ?? year);
  React.useEffect(() => {
    if (!open || !years.length || selected in catalogs) return;
    let active = true;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 8000);
    void fetch('/api/public/holiday-presets?year=' + selected, { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw Error();
        return (await response.json()) as HolidayCatalog;
      })
      .then((value) => {
        if (active) setCatalogs((old) => ({ ...old, [selected]: value }));
      })
      .catch(() => {
        if (active) setCatalogs((old) => ({ ...old, [selected]: null }));
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      abort.abort();
    };
  }, [open, selected]);
  const title = uiText('ui.publicPrices.viewHolidays');
  const name = (day: string) =>
    [
      ...new Set(
        catalogs[selected]?.groups.flatMap((group) =>
          group.entries
            .filter((entry) => entry.date === day)
            .map((entry) => uiText('ui.holidayPresets.' + entry.key)),
        ) ?? [],
      ),
    ].join(' / ') || uiText('ui.publicCalculator.configuredHoliday');
  const date = (day: string) =>
    new Intl.DateTimeFormat(localeFor(i18n.language), {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(new Date(day + 'T00:00:00Z'));
  return (
    <>
      <Button type="button" variant="secondary" disabled={!config} onClick={() => setOpen(true)}>
        {title}
      </Button>
      {open && (
        <Modal
          title={title}
          className="public-holiday-dialog workflow-dialog"
          onClose={() => setOpen(false)}
        >
          <div className="public-holiday-body workflow-form-body">
            <div className="holiday-list-intro">
              <PricingServiceIcon kind="package" />
              <p>{uiText('ui.publicPrices.holiday', { percent: config!.holidayPercent })}</p>
            </div>
            {years.length > 1 && (
              <label>
                {uiText('ui.holidayPresets.year')}
                <CustomSelect value={selected} onChange={(event) => setYear(event.target.value)}>
                  {years.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </CustomSelect>
              </label>
            )}
            {!dates.length ? (
              <p>{uiText('ui.publicPrices.noHolidays')}</p>
            ) : (
              <ul className="public-holiday-dates">
                {dates
                  .filter((day) => day.startsWith(selected + '-'))
                  .map((day) => (
                    <li key={day}>
                      <PricingServiceIcon kind="package" />
                      <div>
                        <strong>{name(day)}</strong>
                        <time dateTime={day}>{date(day)}</time>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
