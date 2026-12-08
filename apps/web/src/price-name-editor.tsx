import React from 'react';
import { useTranslation } from 'react-i18next';
import CustomSelect from './custom-select';
import Icon from './icons';
import IconButton from './icon-button';
import { htmlLanguage, languageName, resolveLanguage, supportedLanguages, uiText } from './i18n';
import { priceName } from './price-label';
import type { PriceRate } from '../../../packages/pricing/calculations';
import './price-name-editor.css';

type NameLanguage = 'en' | 'zh' | 'es';
const nameLanguages = supportedLanguages.filter(
  (language): language is Extract<(typeof supportedLanguages)[number], { code: NameLanguage }> =>
    ['en', 'zh', 'es'].includes(language.code),
);
export default function PriceNameEditor({
  rate,
  onChange,
  onPendingChange,
}: {
  rate: PriceRate;
  onChange: (patch: Partial<PriceRate>) => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const { i18n } = useTranslation();
  const [language, setLanguage] = React.useState<NameLanguage>(
    () => nameLanguages.find((item) => item.code === resolveLanguage(i18n.language))?.code ?? 'en',
  );
  const [drafts, setDrafts] = React.useState({ en: '', zh: '', es: '' });
  React.useEffect(() => {
    onPendingChange(Object.values(drafts).some((value) => value.trim()));
  }, [drafts, onPendingChange]);
  const id = React.useId();
  const t = (key: string, values: Record<string, unknown> = {}) =>
    uiText('ui.priceNameEditor.' + key, values);
  const names = { en: rate.name, zh: rate.nameZh, es: rate.nameEs ?? '' };
  const missing = (['en', 'zh'] as const).filter((code) => !names[code].trim());
  const completed = Object.values(names).filter((value) => value.trim()).length;
  const required = language !== 'es';
  const preview = priceName(rate, language);
  return (
    <fieldset className="price-name-editor">
      <legend>
        <Icon name="globe" />
        {t('title')}
      </legend>
      <p id={id + '-hint'} className="price-name-hint">
        {t('hint')}
      </p>
      <label>
        {t('language')}
        <CustomSelect
          value={language}
          onChange={(event) => setLanguage(event.target.value as NameLanguage)}
          renderChoice={(value, label) => (
            <span className="price-name-language">
              <Icon name={names[value as NameLanguage].trim() ? 'check' : 'globe'} />
              <span>{label}</span>
              <small aria-hidden="true">
                {t(
                  names[value as NameLanguage].trim()
                    ? 'added'
                    : value === 'es'
                      ? 'optional'
                      : 'required',
                )}
              </small>
            </span>
          )}
        >
          {nameLanguages.map(({ code, name, htmlLang }) => (
            <option key={code} value={code} lang={htmlLang}>
              {name}
            </option>
          ))}
        </CustomSelect>
      </label>
      <div className="price-name-field">
        <div className="price-name-field-heading">
          <label htmlFor={id}>{languageName(language)}</label>
          <span>{t(required ? 'required' : 'optional')}</span>
        </div>
        <input
          id={id}
          value={drafts[language]}
          lang={htmlLanguage(language)}
          dir="auto"
          autoComplete="off"
          maxLength={160}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
            event.preventDefault();
            const value = drafts[language].trim();
            if (!value) return;
            onChange({
              [language === 'en' ? 'name' : language === 'zh' ? 'nameZh' : 'nameEs']: value,
            });
            setDrafts((current) => ({ ...current, [language]: '' }));
          }}
          aria-describedby={
            id + '-hint ' + id + '-completion' + (language === 'es' ? ' ' + id + '-fallback' : '')
          }
          onChange={(event) =>
            setDrafts((current) => ({ ...current, [language]: event.target.value }))
          }
        />
        {language === 'es' && (
          <p className="price-name-hint" id={id + '-fallback'}>
            {t('fallback')}
          </p>
        )}
      </div>
      <ul className="price-name-list" aria-label={t('title')}>
        {nameLanguages
          .filter(({ code }) => names[code].trim())
          .map(({ code, name, htmlLang }) => (
            <li key={code}>
              <span>
                <small>{name}</small>
                <strong lang={htmlLang} dir="auto">
                  {names[code]}
                </strong>
              </span>
              <IconButton
                type="button"
                title={t('delete', { language: name })}
                aria-label={t('delete', { language: name })}
                onClick={() =>
                  onChange({
                    [code === 'en' ? 'name' : code === 'zh' ? 'nameZh' : 'nameEs']:
                      code === 'es' ? undefined : '',
                  })
                }
              >
                <Icon name="close" />
              </IconButton>
            </li>
          ))}
      </ul>
      <div id={id + '-completion'} className="price-name-completion" role="status">
        <span>
          <Icon name={missing.length ? 'edit' : 'check'} />
          {t('progress', { count: completed })}
        </span>
        <span>
          {missing.length
            ? t('missing', { languages: missing.map(languageName).join(', ') })
            : t('ready')}
        </span>
      </div>
      <div className="price-name-preview">
        <span>{t('preview')}</span>
        <strong lang={htmlLanguage(language)} dir="auto">
          {preview || t('empty')}
        </strong>
      </div>
    </fieldset>
  );
}
