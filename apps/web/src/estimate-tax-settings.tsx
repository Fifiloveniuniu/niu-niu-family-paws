import type { PricingConfig, PriceRate } from '../../../packages/pricing/calculations';
import { priceName } from './price-label';
import { uiText } from './i18n';
import { useTranslation } from 'react-i18next';
import CustomSelect from './custom-select';
export type TaxDraft = {
  enabled: boolean;
  percent: string;
  included: boolean;
  useLocationRate: boolean;
  rounding: 'floor' | 'nearest';
  taxableRateIds: string[];
};
export const newTaxDraft = (config: PricingConfig): TaxDraft => ({
  enabled: !!config.estimateTax,
  percent: config.estimateTax ? String(config.estimateTax.percent) : '',
  included: config.estimateTax?.included ?? false,
  useLocationRate: config.estimateTax?.useLocationRate ?? false,
  rounding: config.estimateTax?.rounding ?? 'floor',
  taxableRateIds: config.estimateTax?.taxableRateIds ?? [],
});
export function taxPolicy(draft: TaxDraft) {
  const percent = draft.useLocationRate ? 0 : Number(draft.percent);
  const valid =
    !draft.enabled ||
    draft.useLocationRate ||
    (draft.percent.trim() !== '' &&
      /^\d+(\.\d{1,3})?$/.test(draft.percent) &&
      percent >= 0 &&
      percent <= 100);
  return {
    valid,
    value:
      draft.enabled && valid
        ? {
            percent,
            included: draft.included,
            useLocationRate: draft.useLocationRate,
            rounding: draft.rounding,
            taxableRateIds: draft.taxableRateIds,
          }
        : null,
  };
}
export default function EstimateTaxSettings({
  value,
  rates,
  onChange,
}: {
  value: TaxDraft;
  rates: PriceRate[];
  onChange: (value: TaxDraft) => void;
}) {
  const { i18n } = useTranslation();
  const t = (key: string) => uiText('ui.estimateTax.' + key);
  const patch = (fields: Partial<TaxDraft>) => onChange({ ...value, ...fields });
  return (
    <section className="estimate-tax-settings">
      <h3>{t('settings')}</h3>
      <p>{t('scope')}</p>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(event) => patch({ enabled: event.target.checked })}
        />
        {t('confirmed')}
      </label>
      {value.enabled && (
        <>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={value.useLocationRate}
              onChange={(event) => patch({ useLocationRate: event.target.checked })}
            />
            {t('locationRate')}
          </label>
          <label>
            {t('percent')}
            <input
              type="number"
              min="0"
              max="100"
              step="0.001"
              required={!value.useLocationRate}
              disabled={value.useLocationRate}
              value={value.percent}
              onChange={(event) => patch({ percent: event.target.value })}
            />
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={value.included}
              onChange={(event) => patch({ included: event.target.checked })}
            />
            {t('included')}
          </label>
          <label>
            {t('rounding')}
            <CustomSelect
              value={value.rounding}
              onChange={(event) => patch({ rounding: event.target.value as TaxDraft['rounding'] })}
            >
              <option value="floor">{t('floor')}</option>
              <option value="nearest">{t('nearest')}</option>
            </CustomSelect>
          </label>
          <fieldset>
            <legend>{t('taxable')}</legend>
            <p>{t('selectRates')}</p>
            {rates
              .filter((rate) => rate.active)
              .map((rate) => (
                <label className="checkbox-field" key={rate.id}>
                  <input
                    type="checkbox"
                    checked={value.taxableRateIds.includes(rate.id)}
                    onChange={(event) =>
                      patch({
                        taxableRateIds: event.target.checked
                          ? [...value.taxableRateIds, rate.id]
                          : value.taxableRateIds.filter((id) => id !== rate.id),
                      })
                    }
                  />
                  {priceName(rate, i18n.language)}
                </label>
              ))}
          </fieldset>
        </>
      )}
    </section>
  );
}
