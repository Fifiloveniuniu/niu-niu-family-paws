import Icon from './icons';
import CustomSelect from './custom-select';
import { supportedLanguages, type Language, uiText } from './i18n.ts';
import { useTranslation } from 'react-i18next';

export default function MarketingLanguageMenu({
  onChange,
}: {
  onChange: (language: Language) => void;
}) {
  const { i18n } = useTranslation();
  return (
    <div className="marketing-language-menu">
      <CustomSelect
        aria-label={uiText('common.languageMenu')}
        value={i18n.language}
        onChange={(event) => onChange(event.target.value)}
        renderChoice={(_value, label) => (
          <>
            <Icon name="globe" />
            <span>{label}</span>
          </>
        )}
      >
        {supportedLanguages.map(({ code, name, htmlLang }) => (
          <option key={code} value={code} lang={htmlLang}>
            {name}
          </option>
        ))}
      </CustomSelect>
    </div>
  );
}
