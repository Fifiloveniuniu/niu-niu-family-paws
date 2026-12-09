import { servicePhotos } from './marketing-photos';
import { useDialogState } from './dialog-routing';
import { localeFor, localizedText, publicText, uiText } from './i18n.ts';
import { marketingPreview } from './marketing-preview';
import { useEffect, useId, useRef, useState } from 'react';
import IconButton from './icon-button';
import Icon from './icons';
import Modal from './modal';
import { useTranslation } from 'react-i18next';
import {
  usePublicMarketingContent,
  type PublicPhoto,
  type PublicStory,
} from './public-marketing-content';
const suppliedPhotos = servicePhotos('spaces');
export function PhotoGallery({
  student = false,
  photos,
  heading,
  compact = false,
  hideHeading = false,
  galleryId,
}: {
  student?: boolean;
  photos?: PublicPhoto[];
  heading?: string;
  compact?: boolean;
  hideHeading?: boolean;
  galleryId?: string;
}) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const zh = lang === 'zh';
  const content = usePublicMarketingContent();
  const actual = photos ?? (student ? content.studentPhotos : content.spacePhotos);
  const entries: (PublicPhoto & { credit?: string; url?: string; sample: boolean })[] =
    actual.length
      ? actual.map((photo) => ({ ...photo, sample: false }))
      : student
        ? []
        : suppliedPhotos.map((photo) => ({ ...photo, sample: false }));
  const [selected, setSelected] = useDialogState<number | null>(
    galleryId ? 'photo-' + galleryId : student ? 'student-photo' : 'photo',
    null,
    {
      encode: (value) => (value === null ? null : String(value)),
      decode: (raw) => {
        const index = Number(raw);
        if (!Number.isInteger(index) || index < 0 || index >= entries.length)
          throw Error('Photo unavailable');
        return index;
      },
    },
    [entries.length],
  );
  const [activePhoto, setActivePhoto] = useState(0);
  const current = Math.min(activePhoto, entries.length - 1);
  const previews = useRef<HTMLDivElement>(null);
  const [previewFrame, setPreviewFrame] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    if (compact && selected !== null) setActivePhoto(selected);
  }, [compact, selected]);
  useEffect(() => {
    const element = previews.current;
    if (!compact || !element) {
      setPreviewFrame(null);
      return;
    }
    const update = () => {
      const active = element.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      if (active)
        setPreviewFrame({
          x: active.offsetLeft - 3,
          y: active.offsetTop - 3,
          width: active.offsetWidth + 6,
          height: active.offsetHeight + 6,
        });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [compact, current, entries.length]);

  const changePhoto = (index: number) => setActivePhoto(index);
  const movePhotos = (direction: number) =>
    changePhoto((current + direction + entries.length) % entries.length);
  const title = useId();
  const close = () => {
    setSelected(null);
  };
  return (
    <section
      className={
        'photo-gallery' +
        (compact ? ' service-photo-gallery' : '') +
        (!student ? ' owner-photo-gallery' : '')
      }
      data-photo-count={entries.length}
      aria-labelledby={compact || hideHeading ? undefined : title}
      aria-label={compact || hideHeading ? heading : undefined}
    >
      {!compact && !hideHeading && (
        <>
          <p className="eyebrow">{uiText('ui.marketingGalleries.aCloserLook')}</p>
          <h2 id={title}>
            {heading ??
              (student
                ? uiText('ui.marketingGalleries.aCraftWorthACloserLook')
                : uiText('ui.marketingGalleries.theLittleDetailsOfCare'))}
          </h2>
        </>
      )}
      {student && !actual.length && (
        <p className="sample-explanation">{uiText('ui.marketingGalleries.studentPhotosPending')}</p>
      )}
      {compact && entries.length ? (
        <>
          <div className="service-photo-scene">
            {entries.map((photo, index) => (
              <button
                key={photo.src}
                className={
                  'photo-open service-photo-slide' +
                  (index === current ? ' service-photo-current' : '')
                }
                data-photo-index={index}
                data-active={index === current || undefined}
                aria-hidden={index !== current || undefined}
                tabIndex={index === current ? 0 : -1}
                aria-label={
                  uiText('ui.marketingGalleries.enlargePhoto') + publicText(photo.caption, lang)
                }
                onClick={() => setSelected(index)}
              >
                <img
                  src={photo.src}
                  alt={publicText(photo.alt, lang)}
                  width="600"
                  height="750"
                  loading="lazy"
                  data-inset={photo.inset || undefined}
                />
                {index === current && <span aria-hidden="true">↗</span>}
              </button>
            ))}
          </div>
          <p className="service-photo-caption">{publicText(entries[current].caption, lang)}</p>
          {entries.length > 1 && (
            <>
              <div
                ref={previews}
                className="service-photo-thumbnails"
                data-has-indicator={previewFrame !== null || undefined}
              >
                {previewFrame && (
                  <span
                    className="photo-preview-indicator"
                    aria-hidden="true"
                    style={{
                      width: previewFrame.width,
                      height: previewFrame.height,
                      transform: `translate3d(${previewFrame.x}px, ${previewFrame.y}px, 0)`,
                    }}
                  />
                )}
                {entries.map((photo, index) => (
                  <button
                    key={photo.src}
                    type="button"
                    data-photo-thumbnail={index}
                    aria-label={uiText('ui.marketingPhotos.show') + publicText(photo.caption, lang)}
                    title={publicText(photo.caption, lang)}
                    aria-pressed={index === current}
                    onClick={() => changePhoto(index)}
                  >
                    <img
                      src={photo.src}
                      alt=""
                      width="48"
                      height="60"
                      loading="lazy"
                      data-inset={photo.inset || undefined}
                    />
                  </button>
                ))}
              </div>
              <div className="photo-strip-controls">
                <IconButton
                  aria-label={uiText('ui.marketingPhotos.previous')}
                  onClick={() => movePhotos(-1)}
                >
                  <Icon name="chevron-left" />
                </IconButton>
                <span aria-live="polite" aria-atomic="true">
                  {uiText('ui.marketingPhotos.position', {
                    current: current + 1,
                    count: entries.length,
                  })}
                </span>
                <IconButton
                  aria-label={uiText('ui.marketingPhotos.next')}
                  onClick={() => movePhotos(1)}
                >
                  <Icon name="chevron-right" />
                </IconButton>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="photo-grid">
          {entries.map((photo, index) => (
            <figure key={photo.src}>
              <button
                className="photo-open"
                aria-label={
                  uiText('ui.marketingGalleries.enlargePhoto') + publicText(photo.caption, lang)
                }
                onClick={() => setSelected(index)}
              >
                <img
                  src={photo.src}
                  alt={publicText(photo.alt, lang)}
                  width="600"
                  height="700"
                  loading="lazy"
                  data-inset={photo.inset || undefined}
                />
                <span aria-hidden="true">↗</span>
              </button>
              <figcaption>
                <span className="cute-note">{publicText(photo.caption, lang)}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {selected !== null && entries[selected] && (
        <Modal
          title={uiText('ui.marketingGalleries.photoViewer')}
          className="photo-dialog"
          onClose={close}
          dismissOnBackdrop
        >
          <div>
            <div className="photo-viewer-frame" data-inset={entries[selected].inset || undefined}>
              <img src={entries[selected].src} alt={publicText(entries[selected].alt, lang)} />
            </div>
            <p>
              {publicText(entries[selected].caption, lang)}
              {entries[selected].sample ? uiText('ui.marketingGalleries.stockPhoto') : ''}
            </p>
          </div>
        </Modal>
      )}
    </section>
  );
}
export function StoryQuotes({
  stories,
  student = false,
  preview = false,
}: {
  stories: PublicStory[];
  student?: boolean;
  preview?: boolean;
}) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  return stories.length ? (
    <div className="story-quotes">
      {stories.map((story, index) => (
        <figure key={index}>
          <blockquote>
            <span className="story-quote-mark" aria-hidden="true">
              “
            </span>
            {preview && publicText(story.quote, lang).length > 200
              ? publicText(story.quote, lang).slice(0, 200).trimEnd() + '…'
              : publicText(story.quote, lang)}
            <span className="story-quote-mark story-quote-mark-close" aria-hidden="true">
              ”
            </span>
          </blockquote>
          <figcaption>— {publicText(story.attribution, lang)}</figcaption>
        </figure>
      ))}
    </div>
  ) : (
    <div className="story-awaiting">
      <p className="story-empty-title">
        {student
          ? uiText('ui.marketingGalleries.studentStoriesComingSoon', {}, lang)
          : uiText('ui.marketingGalleries.familyStoriesComingSoon', {}, lang)}
      </p>
      <p className="story-empty-detail">
        {student
          ? uiText('ui.marketingGalleries.weLlShareTheirFirstHandLearningExperiencesHere', {}, lang)
          : uiText('ui.marketingGalleries.weLlShareTheirWordsHereWithPermissionFrom', {}, lang)}
      </p>
      <span className="cute-note">
        {uiText('ui.marketingGalleries.everyLittleStoryMatters', {}, lang)}
      </span>
    </div>
  );
}

export function FamilyStories() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  const content = usePublicMarketingContent();
  return (
    <section id="family-stories" className="editorial-page" data-scroll-scene>
      <p className="eyebrow">{uiText('ui.marketingGalleries.theLittleMomentsInTheirOwnWords')}</p>
      <h2>{uiText('ui.marketingGalleries.kindWordsFromOurFamilies')}</h2>
      <StoryQuotes stories={content.testimonials} />
    </section>
  );
}
