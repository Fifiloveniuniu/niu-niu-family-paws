import React from 'react';
import { useTranslation } from 'react-i18next';
import business, { brandText, businessContacts } from './business-brand';
import { uiText } from './i18n';
import { currentRoute, updateQuery } from './routing';
import { renderBusinessCard, cardStyles } from '../../../packages/brand/render-card.mjs';
import SegmentedTabs from './segmented-tabs';
import Button from './button';
import CardDownloadMenu from './card-download-menu';
import Icon from './icons';
import Modal from './modal';
import { useDialogState } from './dialog-routing';
import './branding.css';
import BrandFonts from './brand-fonts';
import type { CardDownloadFormat } from './card-downloads';

const text = (key: string) => uiText('ui.branding.' + key);
const files = { logo: business.logo, ...business.graphics, ...business.marketingArtwork };
type Asset = keyof typeof files;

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
  const activeStyles = cardStyles;
  const section =
    requested === 'details'
      ? 'info'
      : ['assets', 'info', 'guide'].includes(requested ?? '')
        ? (requested ?? 'card')
        : 'card';
  const [sourceAssets, setSourceAssets] =
    React.useState<Parameters<typeof renderBusinessCard>[1]>();
  const collection = React.useMemo(
    () =>
      sourceAssets
        ? Object.fromEntries(
            activeStyles.map((id) => [
              id,
              renderBusinessCard(
                business,
                { ...sourceAssets, embedFonts: false, licenses: '' },
                i18n.language,
                id,
              ),
            ]),
          )
        : undefined,
    [sourceAssets, activeStyles, i18n.language],
  );
  const [pendingDownload, setPendingDownload] = React.useState<string>();
  const [downloadError, setDownloadError] = React.useState<string>();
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
    const controller = new AbortController();
    const { signal } = controller;
    setFailed(false);
    setSourceAssets(undefined);
    void Promise.all([
      dataUrl(business.logo, signal),
      dataUrl('/fonts/lora.ttf', signal),
      dataUrl('/fonts/nunito.ttf', signal),
      dataUrl('/fonts/caveat.ttf', signal),
      readAsset('/fonts/Lora-OFL.txt', signal).then((value) => value.text()),
      readAsset('/fonts/Nunito-Sans-OFL.txt', signal).then((value) => value.text()),
      readAsset('/fonts/Caveat-OFL.txt', signal).then((value) => value.text()),
    ])
      .then(([logo, lora, nunito, caveat, loraLicense, nunitoLicense, caveatLicense]) => {
        if (!signal.aborted)
          setSourceAssets({
            logo,
            lora: lora.split(',')[1],
            nunito: nunito.split(',')[1],
            caveat: caveat.split(',')[1],
            licenses: loraLicense + '\n\n' + nunitoLicense + '\n\n' + caveatLicense,
          });
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);
  React.useEffect(() => {
    if (!collection || !styleChoice) return;
    document.getElementById('card-' + styleChoice)?.scrollIntoView({ block: 'start' });
  }, [collection, styleChoice]);
  const download = async (id: string, format: CardDownloadFormat) => {
    if (!sourceAssets || pendingDownload) return;
    setPendingDownload(id);
    setDownloadError(undefined);
    try {
      const { downloadCardPair } = await import('./card-downloads');
      const files = renderBusinessCard(business, sourceAssets, i18n.language, id);
      await downloadCardPair(
        files,
        i18n.language,
        business.name + '-' + text('style' + id),
        format,
      );
    } catch {
      setDownloadError(id);
    } finally {
      setPendingDownload(undefined);
    }
  };
  return (
    <section className="branding-page tab-workspace" aria-label={text('tab')}>
      <SegmentedTabs
        label={text('tab')}
        value={section}
        onChange={(value) => updateQuery({ brand: value === 'card' ? null : value })}
        items={['card', 'assets', 'info', 'guide'].map((value) => ({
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
              <div>
                <p className="branding-subtitle">{text('size')}</p>
                <p className="branding-size-note">{text('actualSize')}</p>
                <p className="branding-size-note">{text('pairHint')}</p>
              </div>
            </div>
            {failed ? (
              <div role="alert">
                <p>{text('error')}</p>
                <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
                  {text('retry')}
                </Button>
              </div>
            ) : !collection ? (
              <p role="status">{text('loading')}</p>
            ) : activeStyles.length === 0 ? (
              <p>{text('noDesigns')}</p>
            ) : (
              <div className="branding-design-gallery">
                {activeStyles.map((id) => (
                  <article
                    className="branding-design-card"
                    id={'card-' + id}
                    data-card-design={id}
                    key={id}
                    aria-labelledby={'card-heading-' + id}
                    aria-busy={pendingDownload === id}
                  >
                    <div className="branding-design-heading">
                      <h2 id={'card-heading-' + id}>{text('style' + id)}</h2>
                    </div>
                    <div className="branding-card-grid">
                      {['front', 'back'].map((side) => (
                        <figure key={side}>
                          <figcaption>{text(side)}</figcaption>
                          {/* Only our XML-escaped, asset-backed renderer supplies this markup. */}
                          <div
                            className="branding-card-face"
                            dangerouslySetInnerHTML={{ __html: collection[id][side + '.svg'] }}
                          />
                        </figure>
                      ))}
                    </div>
                    <div className="branding-design-downloads">
                      <CardDownloadMenu
                        disabled={!!pendingDownload}
                        onDownload={(format) => download(id, format)}
                      />
                    </div>
                    {pendingDownload === id && <p role="status">{text('preparingDownload')}</p>}
                    {downloadError === id && <p role="alert">{text('downloadError')}</p>}
                  </article>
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
          <>
            <p className="branding-guide-intro">{text('assetNote')}</p>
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
          </>
        )}
        {section === 'info' && (
          <div className="branding-details">
            <section>
              <h2>{text('shared')}</h2>
              <dl>
                <div>
                  <dt>{text('name')}</dt>
                  <dd>{business.name}</dd>
                </div>
                <div>
                  <dt>{text('legalName')}</dt>
                  <dd>{business.legalName}</dd>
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
          </div>
        )}
        {section === 'guide' && (
          <div className="branding-guide">
            <p className="branding-guide-intro">{text('guideIntro')}</p>
            <div className="branding-details">
              <section>
                <h2>{text('colors')}</h2>
                <div className="branding-swatches">
                  {Object.entries(business.cardPalette).map(([name, color]) => (
                    <div key={name}>
                      <span style={{ background: color }} aria-hidden="true" />
                      <strong>{text(name)}</strong>
                      <code>{color}</code>
                    </div>
                  ))}
                </div>
                <p>{text('paletteNote')}</p>
              </section>
              <section>
                <h2>{text('fonts')}</h2>
                <BrandFonts />
                <p>{text('fontChinese')}</p>
              </section>
              {['logoRules', 'printRules', 'composition', 'websiteIdeas'].map((key) => (
                <section key={key}>
                  <h2>{text(key)}</h2>
                  <p>{text(key + 'Body')}</p>
                </section>
              ))}
            </div>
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
