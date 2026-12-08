import React from 'react';
import { useTranslation } from 'react-i18next';
import business, { brandText, businessContacts } from './business-brand';
import { uiText } from './i18n';
import { currentRoute, updateQuery } from './routing';
import { renderBusinessCard } from '../../../packages/brand/render-card.mjs';
import SegmentedTabs from './segmented-tabs';
import Button from './button';
import CustomSelect from './custom-select';
import Icon from './icons';
import Modal from './modal';
import { useDialogState } from './dialog-routing';
import './branding.css';

const text = (key: string) => uiText('ui.branding.' + key);
const files = { logo: business.logo, ...business.graphics };
type Asset = keyof typeof files;
const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

async function readAsset(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw Error('Brand asset unavailable');
  return response;
}
async function dataUrl(path: string, signal: AbortSignal) {
  const blob = await (await readAsset(path, signal)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error('Brand asset could not be read'));
    reader.readAsDataURL(blob);
  });
}

export default function Branding() {
  const { i18n } = useTranslation();
  const query = new URLSearchParams(currentRoute().search);
  const requested = query.get('brand');
  const styleChoice = query.get('cardStyle');
  const style = styleChoice === 'soft' || styleChoice === 'minimal' ? styleChoice : 'classic';
  const section = requested === 'assets' || requested === 'details' ? requested : 'card';
  const [generated, setGenerated] = React.useState<{
    language: string;
    style: string;
    files: Record<string, string>;
  }>();
  const assets =
    generated?.language === i18n.language && generated.style === style
      ? generated.files
      : undefined;
  const [failed, setFailed] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);
  const [selected, setSelected] = useDialogState<Asset | null>('brand-asset', null, {
    encode: (value) => value,
    decode: (value) => {
      if (!Object.hasOwn(files, value)) throw Error('Unknown brand asset');
      return value as Asset;
    },
  });
  React.useEffect(() => {
    const language = i18n.language;
    const controller = new AbortController();
    const { signal } = controller;
    setFailed(false);
    setGenerated(undefined);
    void Promise.all([
      dataUrl(business.logo, signal),
      dataUrl('/fonts/lora.ttf', signal),
      dataUrl('/fonts/nunito.ttf', signal),
      readAsset('/fonts/Lora-OFL.txt', signal).then((value) => value.text()),
      readAsset('/fonts/Nunito-Sans-OFL.txt', signal).then((value) => value.text()),
    ])
      .then(([logo, lora, nunito, loraLicense, nunitoLicense]) => {
        if (!signal.aborted)
          setGenerated({
            language,
            style,
            files: renderBusinessCard(
              business,
              {
                logo,
                lora: lora.split(',')[1],
                nunito: nunito.split(',')[1],
                licenses: loraLicense + '\n\n' + nunitoLicense,
              },
              language,
              style,
            ),
          });
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt, i18n.language, style]);
  const download = (name: string) => {
    if (!assets?.[name]) return;
    const url = URL.createObjectURL(new Blob([assets[name]], { type: 'image/svg+xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'niu-niu-business-card-' + i18n.language + '-' + style + '-' + name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section className="branding-page tab-workspace" aria-label={text('tab')}>
      <SegmentedTabs
        label={text('tab')}
        value={section}
        onChange={(value) => updateQuery({ brand: value === 'card' ? null : value })}
        items={['card', 'assets', 'details'].map((value) => ({
          value,
          label: text(value),
          id: 'brand-tab-' + value,
          panelId: 'brand-panel-' + value,
        }))}
      />
      <div role="tabpanel" id={'brand-panel-' + section} aria-labelledby={'brand-tab-' + section}>
        {section === 'card' && (
          <>
            <div className="branding-toolbar">
              <div className="branding-card-settings">
                <label>
                  {text('style')}
                  <CustomSelect
                    aria-label={text('style')}
                    value={style}
                    onChange={(event) =>
                      updateQuery({
                        cardStyle: event.target.value === 'classic' ? null : event.target.value,
                      })
                    }
                  >
                    {['classic', 'soft', 'minimal'].map((value) => (
                      <option key={value} value={value}>
                        {text('style' + value)}
                      </option>
                    ))}
                  </CustomSelect>
                </label>
                <div>
                  <p className="branding-subtitle">{text('size')}</p>
                  <p className="branding-size-note">{text('actualSize')}</p>
                </div>
              </div>
              <div className="branding-actions">
                <Button icon="download" disabled={!assets} onClick={() => download('front.svg')}>
                  {text('downloadFront')}
                </Button>
                <Button
                  icon="download"
                  variant="secondary"
                  disabled={!assets}
                  onClick={() => download('back.svg')}
                >
                  {text('downloadBack')}
                </Button>
                <Button
                  icon="download"
                  variant="secondary"
                  disabled={!assets}
                  onClick={() => download('preview.svg')}
                >
                  {text('downloadBoth')}
                </Button>
              </div>
            </div>
            {failed ? (
              <div role="alert">
                <p>{text('error')}</p>
                <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
                  {text('retry')}
                </Button>
              </div>
            ) : !assets ? (
              <p role="status">{text('loading')}</p>
            ) : (
              <div className="branding-card-grid">
                {['front', 'back'].map((side) => (
                  <figure key={side}>
                    <figcaption>{text(side)}</figcaption>
                    <img src={svgUrl(assets[side + '.svg'])} alt={text(side)} />
                  </figure>
                ))}
              </div>
            )}
            <p className="branding-qr-note">
              <Icon name="globe" />
              {text('qr')} <a href={business.website}>{new URL(business.website).hostname} ↗</a>
            </p>
          </>
        )}
        {section === 'assets' && (
          <div className="branding-assets">
            {(Object.entries(files) as [Asset, string][]).map(([kind, src]) => (
              <article className="branding-asset" key={kind}>
                <button
                  className="branding-asset-preview"
                  aria-label={text('preview') + ': ' + text(kind)}
                  onClick={() => setSelected(kind)}
                >
                  <img
                    className={kind === 'logo' ? 'branding-logo' : ''}
                    src={src}
                    alt={text(kind)}
                  />
                </button>
                <div className="branding-asset-caption">
                  <h2>{text(kind)}</h2>
                  <a
                    className="language"
                    href={src}
                    download
                    aria-label={text('download') + ': ' + text(kind)}
                  >
                    <Icon name="download" />
                    {text('download')}
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
        {section === 'details' && (
          <div className="branding-details">
            <section>
              <h2>{text('shared')}</h2>
              <dl>
                <div>
                  <dt>{text('name')}</dt>
                  <dd>{business.name}</dd>
                </div>
                <div>
                  <dt>{text('website')}</dt>
                  <dd>
                    <a href={business.website}>{new URL(business.website).hostname} ↗</a>
                  </dd>
                </div>
                <div>
                  <dt>{text('tagline')}</dt>
                  <dd>{brandText(business.tagline, i18n.language)}</dd>
                </div>
              </dl>
            </section>
            <section>
              <h2>{text('contacts')}</h2>
              <dl>
                {businessContacts(i18n.language).map(({ kind, label, value, href }) => (
                  <div key={kind}>
                    <dt>{label}</dt>
                    <dd>{href ? <a href={href}>{value}</a> : value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section>
              <h2>{text('colors')}</h2>
              <div className="branding-swatches">
                {Object.entries(business.colors).map(([name, color]) => (
                  <div key={name}>
                    <span style={{ background: color }} aria-hidden="true" />
                    <code>{color}</code>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
      {selected && (
        <Modal
          title={text(selected)}
          onClose={() => setSelected(null)}
          className="branding-asset-modal"
        >
          <img
            className={selected === 'logo' ? 'branding-logo' : ''}
            src={files[selected]}
            alt={text(selected)}
          />
          <a className="language" href={files[selected]} download>
            <Icon name="download" />
            {text('download')}
          </a>
        </Modal>
      )}
    </section>
  );
}
