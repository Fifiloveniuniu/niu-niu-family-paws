import { uiText } from './i18n';
import { CarePreviewArtwork, PreparationArtwork } from './marketing-page-artwork';
import { useTranslation } from 'react-i18next';

/** Decorative, original vector portraits; never presented as customer photos. */
export function PetPortrait({
  species,
  experience = false,
}: {
  species: 'dog' | 'cat' | 'rabbit';
  experience?: boolean;
}) {
  const image = (
    experience
      ? { dog: 'tinyTeam', cat: 'threeCats', rabbit: 'rabbit-familiar-routine' }
      : { dog: 'goldenGreeting', cat: 'kittenYarn', rabbit: 'rabbitCare' }
  )[species];
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="118" rx="105" ry="68" fill="#f2c8ad" opacity=".3" />
      <image
        href={'/images/marketing/illustrations/' + image + '.webp'}
        x="8"
        y="5"
        width="224"
        height="190"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

export function PetCareStories() {
  const { t } = useTranslation();
  return (
    <section
      id="pet-routines"
      data-scroll-scene
      className="pet-stories"
      aria-labelledby="pet-stories-title"
    >
      <div className="section-heading">
        <p className="eyebrow">{t('petsLabel')}</p>
        <h2 id="pet-stories-title">{t('petsTitle')}</h2>
      </div>
      <div className="pet-story-grid">
        {(['dog', 'cat', 'rabbit'] as const).map((species, index) => (
          <article
            className={'pet-story pet-story-' + species}
            data-scroll-object="rise"
            key={species}
          >
            <div className="pet-portrait" data-scroll-object="portrait">
              <PetPortrait species={species} />
            </div>
            <p className="eyebrow">
              0{index + 1} / {t(species + 'Name')}
            </p>
            <h3>{t(species + 'Note')}</h3>
            <p>{t(species + 'Body')}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CareStory() {
  const { t } = useTranslation();
  return (
    <section
      id="care-approach"
      data-scroll-scene
      className="care-story"
      aria-labelledby="care-story-title"
    >
      <div className="section-heading" data-scroll-object="rise">
        <p className="eyebrow">{t('storyLabel')}</p>
        <h2 id="care-story-title">{uiText('ui.marketingShell.ourApproach')}</h2>
      </div>
      <ul className="care-approach-highlights" role="list">
        <li>
          <CarePreviewArtwork kind="meals" />
          <h3>{uiText('ui.careApproach.meals')}</h3>
          <p>{uiText('ui.careApproach.mealsCaption')}</p>
        </li>
        <li>
          <CarePreviewArtwork kind="rest" />
          <h3>{uiText('ui.careApproach.rest')}</h3>
          <p>{uiText('ui.careApproach.restCaption')}</p>
        </li>
        <li>
          <CarePreviewArtwork kind="greetings" />
          <h3>{uiText('ui.careApproach.greetings')}</h3>
          <p>{uiText('ui.careApproach.greetingsCaption')}</p>
        </li>
      </ul>
      <a className="text-link" href="/services/#prepare" data-scroll-object="rise">
        {t('prepareLink')} <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}

export function VisitPreparation() {
  const { t } = useTranslation();
  return (
    <section
      data-scroll-scene
      id="prepare"
      className="visit-preparation"
      aria-labelledby="prepare-title"
    >
      <div className="section-heading">
        <p className="eyebrow">{t('prepareLabel')}</p>
        <h2 id="prepare-title">{t('prepareTitle')}</h2>
        <p>{t('prepareIntro')}</p>
      </div>
      <ol className="preparation-list">
        {[1, 2, 3, 4].map((number) => (
          <li data-scroll-object="rise" key={number}>
            <PreparationArtwork kind={number} />
            <div>
              <h3>{t('prepare' + number)}</h3>
              <p>{t('prepare' + number + 'Body')}</p>
            </div>
          </li>
        ))}
      </ol>
      <a className="text-link" href="/pricing/#cancellation-policy">
        {t('planningLink')} <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}
