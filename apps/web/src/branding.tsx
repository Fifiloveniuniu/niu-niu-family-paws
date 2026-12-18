import SocialPostPreview from './social-post-preview';
import DiscoveryAdmin from './discovery-admin';
import { trackActivity } from './site-analytics';
import React from 'react';
import { useTranslation } from 'react-i18next';
import business, { brandText, businessContacts, businessName } from './business-brand';
import { uiText } from './i18n';
import { currentRoute, updateQuery } from './routing';
import {
  renderBusinessCard,
  cardStyles,
  cardArtworkAssets,
  cardArtworkPath,
} from '../../../packages/brand/render-card.mjs';
import SegmentedTabs from './segmented-tabs';
import CustomSelect from './custom-select';
import Button from './button';
import IconButton from './icon-button';
import CardDownloadMenu from './card-download-menu';
import Icon from './icons';
import Modal from './modal';
import { useDialogState } from './dialog-routing';
import './branding.css';
import BrandGuide from './brand-guide';
import BrandDocumentation from './brand-documentation';
import { brandAssetCategories } from './brand-documentation-topics';
import useCardApprovals from './card-approvals';
import marketingAssets from '../../../packages/brand/marketing-assets.json';
import { marketingGuideCopy } from './marketing-brand-guide';
import type { CardDownloadFormat } from './card-downloads';
import { vectorAssets, vectorAssetLabel } from './brand-vector-assets';

const text = (key: string) => uiText('ui.branding.' + key);
const files: Record<string, string> = {
  ...Object.fromEntries(Object.entries(marketingAssets).map(([id, path]) => ['site:' + id, path])),
  ...business.graphics,
  ...business.marketingArtwork,
  ...business.profilePictures,
  ...vectorAssets,
};
type Asset = keyof typeof files;
const galleryStyles = ['pawparty', ...cardStyles.filter((id) => id !== 'pawparty')];

async function readAsset(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw Error('Brand asset unavailable');
  return response;
}
async function dataUrl(path: string | undefined, signal: AbortSignal) {
  if (!path) throw Error('Brand asset unavailable');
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
  const assetLabel = (key: string) =>
    key.startsWith('site:')
      ? marketingGuideCopy(i18n.language).title + ' · ' + key.slice(5).replaceAll('-', ' ')
      : key.includes(':')
        ? vectorAssetLabel(key, i18n.language)
        : text(key);
  const assetCopy = marketingGuideCopy(i18n.language);
  const query = new URLSearchParams(currentRoute().search);
  const assetFilter = query.get('assetCategory') ?? 'all';
  const requested = query.get('brand');
  const styleChoice = query.get('cardStyle');
  const activeStyles = cardStyles;
  const approvals = useCardApprovals();
  const gallerySection = query.get('cards') === 'approved' ? 'approved' : 'all';
  const visibleStyles =
    gallerySection === 'approved'
      ? galleryStyles.filter((id) =>
          (approvals.value?.approved as string[] | undefined)?.includes(id),
        )
      : galleryStyles;
  const section =
    requested === 'details'
      ? 'info'
      : ['assets', 'info', 'guide', 'discovery', 'social'].includes(requested ?? '')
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
      dataUrl('/fonts/brand-chinese.ttf', signal),
      readAsset('/fonts/zcoolkuaile-OFL.txt', signal).then((value) => value.text()),
      dataUrl('/fonts/brand-vietnamese.ttf', signal),
      dataUrl('/fonts/brand-korean.ttf', signal),
      readAsset('/fonts/mali-OFL.txt', signal).then((value) => value.text()),
      readAsset('/fonts/jua-OFL.txt', signal).then((value) => value.text()),
    ])
      .then(
        ([
          logo,
          lora,
          nunito,
          caveat,
          loraLicense,
          nunitoLicense,
          caveatLicense,
          chinese,
          chineseLicense,
          vietnamese,
          korean,
          vietnameseLicense,
          koreanLicense,
        ]) => {
          if (!signal.aborted)
            setSourceAssets({
              logo,
              lora: lora.split(',')[1],
              nunito: nunito.split(',')[1],
              caveat: caveat.split(',')[1],
              chinese: chinese.split(',')[1],
              vietnamese: vietnamese.split(',')[1],
              korean: korean.split(',')[1],
              licenses:
                loraLicense +
                '\n\n' +
                nunitoLicense +
                '\n\n' +
                caveatLicense +
                '\n\n' +
                chineseLicense +
                '\n\n' +
                vietnameseLicense +
                '\n\n' +
                koreanLicense,
            });
        },
      )
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);
  const revealedStyle = React.useRef<string | undefined>(undefined);
  React.useEffect(() => {
    if (!styleChoice) {
      revealedStyle.current = undefined;
      return;
    }
    if (!collection || revealedStyle.current === styleChoice) return;
    revealedStyle.current = styleChoice;
    document.getElementById('card-' + styleChoice)?.scrollIntoView({ block: 'start' });
  }, [collection, styleChoice]);
  const download = async (id: string, format: CardDownloadFormat) => {
    if (!sourceAssets || pendingDownload) return;
    const language = i18n.language;
    const designName = uiText('ui.branding.style' + id, {}, language);
    setPendingDownload(id);
    setDownloadError(undefined);
    try {
      const { downloadCardPair } = await import('./card-downloads');
      const illustrations = Object.fromEntries(
        await Promise.all(
          cardArtworkAssets(id).map(async (name) => [
            name,
            await dataUrl(cardArtworkPath(business, name), new AbortController().signal),
          ]),
        ),
      );
      const files = renderBusinessCard(business, { ...sourceAssets, illustrations }, language, id);
      await downloadCardPair(files, language, businessName(language) + '-' + designName, format, {
        index: cardStyles.indexOf(id),
        name: designName,
      });
      void trackActivity('card_download');
    } catch {
      setDownloadError(id);
    } finally {
      setPendingDownload(undefined);
    }
  };
  const downloadAll = async (format: CardDownloadFormat) => {
    if (!sourceAssets || pendingDownload || format === 'svg') return;
    setPendingDownload('all');
    setDownloadError(undefined);
    const language = i18n.language;
    const collectionText = (key: string) => uiText('ui.branding.' + key, {}, language);
    try {
      const { downloadCardCollection } = await import('./card-collection-downloads');
      const images: Record<string, string> = {};
      async function* entries() {
        for (const id of cardStyles) {
          for (const asset of cardArtworkAssets(id))
            if (!images[asset])
              images[asset] = await dataUrl(
                cardArtworkPath(business, asset),
                new AbortController().signal,
              );
          yield {
            name: collectionText('style' + id),
            files: renderBusinessCard(
              business,
              { ...sourceAssets!, illustrations: images },
              language,
              id,
            ),
          };
        }
      }
      await downloadCardCollection(
        entries(),
        cardStyles.length,
        language,
        businessName(language),
        format,
        [collectionText('front'), collectionText('back')],
      );
      void trackActivity('card_download');
    } catch {
      setDownloadError('all');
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
        items={['info', 'card', 'assets', 'guide', 'discovery', 'social'].map((value) => ({
          value,
          label: text(value),
          id: 'brand-tab-' + value,
          panelId: 'brand-panel-' + value,
        }))}
      />
      <div role="tabpanel" id={'brand-panel-' + section} aria-labelledby={'brand-tab-' + section}>
        {section === 'card' && (
          <>
            <div className="branding-collection-filter">
              <label>
                <CustomSelect
                  aria-label={text('filterCards')}
                  value={gallerySection}
                  onChange={(event) =>
                    updateQuery({ cards: event.target.value === 'all' ? null : event.target.value })
                  }
                >
                  <option value="all">{text('allAvailable')}</option>
                  <option value="approved">{text('ownerApproved')}</option>
                </CustomSelect>
              </label>
              <CardDownloadMenu
                collection
                disabled={!sourceAssets || !!pendingDownload}
                onDownload={downloadAll}
              />
            </div>
            {pendingDownload === 'all' && <p role="status">{text('preparingDownload')}</p>}
            {downloadError === 'all' && <p role="alert">{text('error')}</p>}
            {approvals.error && (
              <div role="alert" className="branding-approval-error">
                <p>{text(approvals.error)}</p>
                <Button
                  variant="secondary"
                  disabled={approvals.busy}
                  onClick={() => void (approvals.canRetry ? approvals.retry() : approvals.load())}
                >
                  {text('retry')}
                </Button>
              </div>
            )}
            {failed ? (
              <div role="alert">
                <p>{text('error')}</p>
                <Button variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
                  {text('retry')}
                </Button>
              </div>
            ) : !collection ? (
              <p role="status">{text('loading')}</p>
            ) : visibleStyles.length === 0 ? (
              <p className="branding-guide-intro">
                {text(gallerySection === 'approved' ? 'noApproved' : 'noDesigns')}
              </p>
            ) : (
              <div className="branding-design-gallery">
                {visibleStyles.map((id) => (
                  <article
                    className="branding-design-card"
                    id={'card-' + id}
                    data-card-design={id}
                    data-approved={
                      (approvals.value?.approved as string[] | undefined)?.includes(id) || undefined
                    }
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
                            dangerouslySetInnerHTML={{
                              __html: collection[id][side + '.svg'],
                            }}
                          />
                        </figure>
                      ))}
                    </div>
                    <div className="branding-design-downloads">
                      <IconButton
                        className={
                          'branding-approval-button' +
                          ((approvals.value?.approved as string[] | undefined)?.includes(id)
                            ? ' is-approved'
                            : '')
                        }
                        disabled={!approvals.value || approvals.busy || !!approvals.error}
                        aria-pressed={
                          (approvals.value?.approved as string[] | undefined)?.includes(id) ?? false
                        }
                        aria-label={
                          text(
                            (approvals.value?.approved as string[] | undefined)?.includes(id)
                              ? 'removeApproval'
                              : 'approveCard',
                          ) +
                          ': ' +
                          text('style' + id)
                        }
                        onClick={() => approvals.toggle(id)}
                      >
                        <Icon
                          name={
                            (approvals.value?.approved as string[] | undefined)?.includes(id)
                              ? 'close'
                              : 'check'
                          }
                        />
                      </IconButton>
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
          </>
        )}
        {section === 'assets' && (
          <>
            <BrandDocumentation
              section="assets"
              selected={assetFilter}
              groups={[
                {
                  label: text('assets'),
                  items: brandAssetCategories.map((id, index) => ({
                    id,
                    label: assetCopy.assetGroups[index],
                  })),
                },
              ]}
            >
              <header>
                <p>{text('assets')}</p>
                <h2>
                  {assetCopy.assetGroups[
                    brandAssetCategories.indexOf(
                      assetFilter as (typeof brandAssetCategories)[number],
                    )
                  ] ?? assetCopy.assetGroups[0]}
                </h2>
                <p className="brand-doc-lead">{assetCopy.assets}</p>
              </header>
              <p className="brand-doc-asset-intro">
                {assetFilter === 'photos' ? assetCopy.photoRule : assetCopy.artRule}
              </p>
              <div className="branding-assets">
                {(Object.entries(files) as [Asset, string][])
                  .filter(([kind]) => kind !== 'site:hero')
                  .filter(
                    ([kind]) =>
                      assetFilter === 'all' ||
                      (assetFilter === 'site'
                        ? kind.startsWith('site:')
                        : assetFilter === 'photos'
                          ? Object.hasOwn(business.graphics, kind)
                          : assetFilter === 'illustrations'
                            ? Object.hasOwn(business.marketingArtwork, kind)
                            : assetFilter === 'profile-pictures'
                              ? Object.hasOwn(business.profilePictures, kind)
                              : kind.startsWith('art:') || kind.startsWith('icon:')),
                  )
                  .map(([kind, src]) => (
                    <article className="branding-asset" key={kind}>
                      <button
                        className="branding-asset-preview"
                        aria-label={text('preview') + ': ' + assetLabel(kind)}
                        onClick={() => setSelected(kind)}
                      >
                        <img src={src} alt={assetLabel(kind)} />
                      </button>
                      <div className="branding-asset-caption">
                        <h2>{assetLabel(kind)}</h2>
                        <a
                          className="language"
                          href={src}
                          download={kind.includes(':') ? kind.replaceAll(':', '-') + '.svg' : true}
                          aria-label={text('download') + ': ' + assetLabel(kind)}
                        >
                          <Icon name="download" />
                          {text('download')}
                        </a>
                      </div>
                    </article>
                  ))}
              </div>
            </BrandDocumentation>
          </>
        )}
        {section === 'info' && (
          <div className="branding-details">
            <section>
              <h2>{text('shared')}</h2>
              <dl>
                <div>
                  <dt>{text('name')}</dt>
                  <dd>
                    {i18n.language === 'en'
                      ? business.name
                      : brandText({ ...business.localizedNames, en: business.name }, i18n.language)}
                  </dd>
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
                  <dt>{text('careSpecies')}</dt>
                  <dd>
                    {business.careSpecies
                      .map((species) => brandText(species.label, i18n.language))
                      .join(' · ')}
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
        {section === 'discovery' && <DiscoveryAdmin />}
        {section === 'social' && <SocialPostPreview />}
        {section === 'guide' && <BrandGuide collection={collection} />}
      </div>
      {selected && (
        <Modal
          title={assetLabel(selected)}
          onClose={() => setSelected(null)}
          className="branding-asset-modal"
        >
          <img src={files[selected]} alt={assetLabel(selected)} />
          <a className="language" href={files[selected]} download>
            <Icon name="download" />
            {text('download')}
          </a>
        </Modal>
      )}
    </section>
  );
}
