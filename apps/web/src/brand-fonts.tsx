import React from 'react';
import { useTranslation } from 'react-i18next';
import fonts from '../../../packages/brand/fonts.json';
import { uiText } from './i18n';
import './brand-fonts.css';

const text = (key: string) => uiText('ui.branding.' + key);
const existing: Record<string, string> = {
  caveat: 'CardCute',
  nunito: 'CardSans',
  lora: 'CardSerif',
};

export default function BrandFonts() {
  const { i18n } = useTranslation();
  return (
    <div className="branding-font-library">
      {fonts.map((font) => (
        <article key={font.file} className="branding-font-card">
          <h3>{font.name}</h3>
          <p className="brand-font-role">
            {text(
              font.sampleLanguage === 'ko'
                ? 'roleKorean'
                : font.chinese
                  ? 'roleChinese'
                  : font.role === 'fontSans'
                    ? 'roleReading'
                    : font.role === 'fontSerif'
                      ? 'roleEditorial'
                      : 'roleDisplay',
            )}
          </p>
          <p
            className="branding-font-sample"
            style={{
              fontFamily: existing[font.file] ?? 'Brand-' + font.file,
              fontWeight: Math.min(font.maxWeight, 600),
            }}
            lang={
              font.sampleLanguage === 'ko'
                ? 'ko'
                : font.chinese
                  ? 'zh'
                  : i18n.language === 'zh'
                    ? 'en'
                    : i18n.language
            }
          >
            {font.sampleLanguage === 'ko' || font.chinese || i18n.language === 'zh'
              ? font.sample
              : text('fontSample')}
          </p>
          <div className="branding-font-links">
            <a href={font.source} target="_blank" rel="noreferrer">
              {text('fontSource')} ↗
            </a>
            <a
              href={'/fonts/' + font.file + '.ttf'}
              download
              aria-label={text('fontDownload') + ': ' + font.name}
            >
              {text('fontDownload')}
            </a>
            <a href={font.license} download aria-label={text('fontLicense') + ': ' + font.name}>
              {text('fontLicense')}
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
