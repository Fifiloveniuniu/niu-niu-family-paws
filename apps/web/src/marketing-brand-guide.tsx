import { useTranslation } from 'react-i18next';
import business from './business-brand';
import BrandFonts from './brand-fonts';
import tokens from '../../../packages/brand/marketing-tokens.json';
import copy from '../../../packages/brand/marketing-copy.json';
import geometryInventory from '../../../packages/brand/marketing-geometry-inventory.json';
import inventory from '../../../packages/brand/marketing-color-inventory.json';
import assets from '../../../packages/brand/marketing-assets.json';
import { resolveLanguage, uiText } from './i18n';
import './marketing-tokens.css';
import './marketing-brand-guide.css';

export function marketingGuideCopy(language: string) {
  return copy[resolveLanguage(language)];
}

export default function MarketingBrandGuide({ topic = 'overview' }: { topic?: string }) {
  const { i18n } = useTranslation();
  const c = marketingGuideCopy(i18n.language);
  const pages = [
    ['/home/', 'home', 'hero'],
    ['/services/', 'services', 'services'],
    ['/about/', 'approach', 'about'],
    ['/pricing/', 'ui.marketingShell.pricing', 'prices'],
    ['/faqs/', 'questions', 'faq'],
    ['/spaces/', 'ui.marketingHome.ourSpaces', 'gallery'],
    ['/academy/', 'ui.marketingShell.groomingAcademy', 'academy'],
    ['/contact/', 'contact', 'contact'],
    ['/errors/404/', '404', 'missing'],
    ['/errors/500/', '500', 'missing'],
  ] as const;
  const labels: Record<string, string> = {
    overview: c.overview,
    colors: c.palette,
    typography: c.type,
    layout: c.layout,
    geometry: c.geometry,
    spacing: c.spacing,
    components: c.components,
    calculator: uiText('ui.publicCalculator.componentName'),
    pages: c.pages,
    imagery: c.art,
  };
  const colorNames = new Map(
    [
      ...Object.entries(tokens.brandPalette),
      ...Object.entries(tokens.webPalette),
      ...Object.entries(tokens.colors),
    ].map(([name, value]) => [value, name]),
  );
  const allColors = [
    ...new Set([
      ...Object.values(tokens.brandPalette),
      ...Object.values(tokens.webPalette),
      ...Object.values(tokens.colors),
      ...inventory,
    ]),
  ];
  if (!labels[topic]) return null;
  return (
    <section className="brand-visual-panel marketing-design-guide">
      <header>
        <p>
          {c.title} / {c.foundations}
        </p>
        <h2>{labels[topic]}</h2>
        <p className="brand-doc-lead">{topic === 'overview' ? c.overviewLead : c.foundationRule}</p>
      </header>
      {topic === 'overview' && (
        <>
          <img className="brand-doc-hero" src={business.marketingArtwork.carePets} alt="" />
          <p>{c.foundationRule}</p>
          <div className="marketing-overview-links">
            {Object.entries(labels)
              .filter(([id]) => id !== 'overview')
              .map(([id, label]) => (
                <a key={id} href={'/app/branding/guide/' + id + '/'}>
                  <strong>{label}</strong>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
          </div>
        </>
      )}
      {topic === 'colors' && (
        <>
          <p>{c.colorRule}</p>
          <div className="brand-palette-ribbon marketing-palette">
            {allColors.map((value) => {
              const name = colorNames.get(value);
              return (
                <div key={value}>
                  <span style={{ background: value }} aria-hidden="true" />
                  {name && (
                    <strong>
                      {Object.hasOwn(tokens.brandPalette, name)
                        ? uiText('ui.branding.' + name)
                        : name.replace(/([a-z])([A-Z])/g, '$1 $2')}
                    </strong>
                  )}
                  <code>{value}</code>
                </div>
              );
            })}
          </div>
        </>
      )}
      {topic === 'typography' && (
        <>
          <div className="marketing-guide-specimen marketing-guide-type">
            {(['heading', 'body', 'note'] as const).map((role) => (
              <figure key={role}>
                <figcaption>{c[role]}</figcaption>
                <p style={{ fontFamily: tokens.fonts[role] }}>
                  {role === 'heading'
                    ? c.sampleTitle
                    : role === 'body'
                      ? c.sampleBody
                      : c.sampleNote}
                </p>
                <code>
                  {role === 'heading'
                    ? '34–82 px / 1.12–1.25 · 400'
                    : role === 'body'
                      ? '16–18 px / 1.6–1.8 · 400–700'
                      : '23–30 px / 1.25 · 400; 46–82 px / 1.08 · 500'}
                </code>
              </figure>
            ))}
            <figure>
              <figcaption>{uiText('ui.marketingTypography.quotes')}</figcaption>
              <p
                style={{
                  fontFamily: tokens.fonts.quote,
                  fontSize: '28px',
                  lineHeight: 1.65,
                  fontWeight: 500,
                  fontStyle: ['zh', 'ko'].includes(i18n.language) ? 'normal' : 'italic',
                }}
              >
                {c.sampleBody}
              </p>
              <code>22–28 px / 1.65 · 500 · italic / CJK upright</code>
            </figure>
          </div>
          <p className="brand-visual-caption">
            {tokens.fonts.heading}
            <br />
            {tokens.fonts.body}
            <br />
            {tokens.fonts.note}
            <br />
            {tokens.fonts.quote}
          </p>
        </>
      )}
      {topic === 'typography' && <BrandFonts />}
      {topic === 'geometry' && (
        <>
          <p>{c.geometryRule}</p>
          <div className="marketing-geometry-samples marketing-guide-specimen">
            {[8, 16, 24, 999].map((radius) => (
              <figure key={radius}>
                <div style={{ borderRadius: radius }} />
                <figcaption>{radius === 999 ? '100%' : radius + ' px'}</figcaption>
              </figure>
            ))}
          </div>
          <div className="marketing-guide-table">
            <table>
              <tbody>
                {Object.entries(tokens.geometry).map(([name, value]) => (
                  <tr key={name}>
                    <th>{name.replace(/([a-z])([A-Z])/g, '$1 $2')}</th>
                    <td>{value} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {topic === 'geometry' && (
        <details className="marketing-color-inventory">
          <summary>{c.renderedSpecs}</summary>
          <p>{c.motionRule}</p>
          <code>{geometryInventory.radii.join(' · ')}</code>
          <p>
            <code>{geometryInventory.borders.join(' · ')}</code>
          </p>
        </details>
      )}
      {topic === 'spacing' && (
        <>
          <p>{c.spacingRule}</p>
          <div className="marketing-spacing-samples">
            {Object.entries(tokens.spacing).map(([name, value]) => (
              <div key={name}>
                <code>{value} px</code>
                <span style={{ width: value }} />
                <strong>{name}</strong>
              </div>
            ))}
          </div>
        </>
      )}

      {topic === 'layout' && (
        <>
          <p>{c.layoutRule}</p>
          <div className="marketing-guide-specimen marketing-guide-layout" aria-label={c.layout}>
            <div>
              <small>01</small>
              <h3>{c.sampleTitle}</h3>
              <p>{c.sampleBody}</p>
              <a className="guide-primary" href="/services/">
                {c.primary}
              </a>
            </div>
            <img src={assets.hero} alt="" />
          </div>
        </>
      )}
      {topic === 'calculator' && (
        <>
          <img className="brand-doc-hero" src={assets['calculator-scale']} alt="" />
          <p>{uiText('ui.publicCalculator.intro')}</p>
          <p>{uiText('ui.publicCalculator.estimateRules')}</p>
          <a className="brand-guide-download" href="/pricing/#price-calculator">
            {uiText('ui.publicCalculator.try')} ↗
          </a>
        </>
      )}
      {topic === 'components' && (
        <>
          <p>{c.componentRule}</p>
          <div className="marketing-guide-specimen marketing-guide-controls">
            <a className="guide-primary" href="/contact/">
              {c.primary}
            </a>
            <a className="guide-secondary" href="/services/">
              {c.secondary} ↗
            </a>
            <span className="guide-focus">{c.focus}</span>
            <button disabled>{c.disabled}</button>
            <details>
              <summary>{c.faq}</summary>
              <p>{c.sampleBody}</p>
            </details>
          </div>
          <div className="marketing-guide-table">
            <table>
              <tbody>
                {c.componentLabels.map((label, index) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>
                      {
                        [
                          '1200 px · 44 px · cocoa / cream · 1.7 px',
                          '44 px · white / evergreen · 8 px',
                          '38–72 px / 1.14 · 16–18 px / 1.65 · 62ch',
                          '44 px · 12 × 24 px · 8 px · 3 px focus',
                          '2 → 1 · 32 px · 24 px gap',
                          'intrinsic width · 16 × 12 px · tabular-nums · overflow-x',
                          '48 px · 700 · 62ch · 1.8',
                          '3 → 1 · 16 px · contain / cover · 92dvh',
                          '44 px · 24 px gap · center',
                          '440 px · 28 px · 28 px Lora · 44 px',
                          '16 px / 1.6 · status / alert · 44 px',
                        ][index]
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {topic === 'pages' && (
        <>
          <div className="marketing-guide-table">
            <table>
              <thead>
                <tr>
                  <th>{c.page}</th>
                  <th>{c.composition}</th>
                </tr>
              </thead>
              <tbody>
                {pages.map(([href, key, rule]) => (
                  <tr key={href}>
                    <th>
                      <a href={href}>{key === '404' || key === '500' ? key : uiText(key)}</a>
                      <code>{href}</code>
                    </th>
                    <td>{c[rule]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {topic === 'imagery' && (
        <>
          <div className="brand-art-samples">
            {[assets.hero, assets['portrait-cat'], assets.blossom, assets['care-home']].map(
              (src) => (
                <img key={src} src={src} alt="" loading="lazy" />
              ),
            )}
          </div>
          <ul>
            <li>{c.artRule}</li>
            <li>{c.photoRule}</li>
            <li>{c.motionRule}</li>
          </ul>
          <p>{c.assets}</p>
        </>
      )}
      <section id="brand-best-practices">
        <h3>{c.bestPractices}</h3>
        <p>
          {topic === 'typography'
            ? c.componentRule
            : topic === 'layout' || topic === 'pages'
              ? c.layoutRule
              : topic === 'imagery'
                ? c.artRule
                : c.foundationRule}
        </p>
      </section>
      <section id="brand-resources">
        <h3>{c.resources}</h3>
        <p>{c.assets}</p>
        <a href="/app/branding/assets/">{uiText('ui.branding.assets')} ↗</a>
      </section>
    </section>
  );
}
