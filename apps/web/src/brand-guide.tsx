import React from 'react';
import business from './business-brand';
import { uiText } from './i18n';
import BrandFonts from './brand-fonts';
import Icon from './icons';
import './brand-guide.css';

const text = (key: string) => uiText('ui.branding.' + key);

export default function BrandGuide({
  collection,
}: {
  collection?: Record<string, Record<string, string>>;
}) {
  return (
    <div className="branding-visual-guide">
      <section className="brand-visual-panel brand-logo-panel">
        <h2>{text('logo')}</h2>
        <figure className="brand-logo-specimen">
          <svg viewBox="0 0 400 300" role="img" aria-label={text('logoClearSpace')}>
            <defs>
              <clipPath id="guide-logo-clip">
                <circle cx="200" cy="150" r="89" />
              </clipPath>
            </defs>
            <rect x="62" y="12" width="276" height="276" rx="8" fill="#fff8ef" />
            <path
              d="M62 61H338M62 239H338M111 12V288M289 12V288"
              stroke="#b6814f"
              strokeDasharray="5 5"
            />
            <image
              href={business.logo}
              x="97"
              y="47"
              width="206"
              height="206"
              clipPath="url(#guide-logo-clip)"
            />
            <circle cx="200" cy="150" r="89" fill="none" stroke="#4b3028" strokeWidth="2" />
            <path
              d="M69 150H103M69 150L75 146M69 150L75 154M103 150L97 146M103 150L97 154"
              fill="none"
              stroke="#4b3028"
              strokeWidth="2"
            />
          </svg>
          <figcaption>{text('logoClearSpace')}</figcaption>
        </figure>
        <a className="brand-guide-download" href={business.logo} download>
          <Icon name="download" />
          {text('download')}
        </a>
      </section>
      <section className="brand-visual-panel">
        <h2>{text('colors')}</h2>
        <div className="brand-palette-ribbon">
          {Object.entries(business.cardPalette).map(([name, color]) => (
            <div key={name}>
              <span style={{ background: color }} aria-hidden="true" />
              <strong>{text(name)}</strong>
              <code>{color}</code>
            </div>
          ))}
        </div>
        <div className="brand-contrast-samples">
          {['white', 'cream', 'peach', 'sand'].map((name) => (
            <div
              key={name}
              style={{
                background: business.cardPalette[name as keyof typeof business.cardPalette],
                color: business.cardPalette.cocoa,
              }}
            >
              <strong>Aa</strong>
              <span>
                {text('cocoa')} + {text(name)}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="brand-visual-panel brand-guide-wide">
        <h2>{text('composition')}</h2>
        <div className="brand-layout-samples">
          {['classic', 'artist', 'minimal'].map((id) => (
            <figure key={id}>
              {collection && (
                <div
                  className="brand-layout-preview"
                  dangerouslySetInnerHTML={{ __html: collection[id]['front.svg'] }}
                />
              )}
              <figcaption>{text('style' + id)}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="brand-visual-panel">
        <h2>{text('printRules')}</h2>
        <svg
          className="brand-print-diagram"
          viewBox="0 0 560 350"
          role="img"
          aria-label={text('safeArea')}
        >
          <rect x="24" y="24" width="512" height="292" rx="3" fill="#f2c8ad" />
          <rect
            x="44"
            y="44"
            width="472"
            height="252"
            fill="#fff8ef"
            stroke="#98513e"
            strokeDasharray="5 5"
          />
          <circle cx="130" cy="124" r="47" fill="#ead8bc" />
          <path
            d="M218 100H456M218 125H422M218 150H379M82 229H283M82 251H260"
            stroke="#4b3028"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <rect
            x="351"
            y="191"
            width="121"
            height="85"
            rx="4"
            fill="none"
            stroke="#b6814f"
            strokeDasharray="4 4"
          />
          <text x="280" y="341" textAnchor="middle" fontSize="18" fill="#4b3028">
            3.5 × 2 in · 300 ppi · 8 pt+
          </text>
        </svg>
        <p className="brand-visual-caption">{text('safeArea')}</p>
      </section>
      <section className="brand-visual-panel">
        <h2>{text('artDirection')}</h2>
        <div className="brand-art-samples">
          <img src={business.marketingArtwork.carePets} alt={text('carePets')} />
          <img src={business.marketingArtwork.gentleGrooming} alt={text('gentleGrooming')} />
          <img src={business.marketingArtwork.rabbitCare} alt={text('rabbitCare')} />
          <img src={business.marketingArtwork.mouseCare} alt={text('mouseCare')} />
        </div>
        <p className="brand-visual-caption">{text('artCaption')}</p>
      </section>
      <section className="brand-visual-panel brand-guide-wide">
        <h2>{text('fonts')}</h2>
        <BrandFonts />
      </section>
    </div>
  );
}
