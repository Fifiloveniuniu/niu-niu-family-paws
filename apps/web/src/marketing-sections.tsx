import { useTranslation } from 'react-i18next';

/** Decorative, original vector portraits; never presented as customer photos. */
export function PetPortrait({ species }: { species: 'dog' | 'cat' | 'rabbit' }) {
  const image = { dog: 'sleepySpaniel', cat: 'kittenYarn', rabbit: 'rabbitCare' }[species];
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
    <section data-scroll-scene className="pet-stories" aria-labelledby="pet-stories-title">
      <div className="section-heading">
        <p className="eyebrow">{t('petsLabel')}</p>
        <h2 id="pet-stories-title">{t('petsTitle')}</h2>
        <p>{t('petsIntro')}</p>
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
      <span className="story-flower" aria-hidden="true" data-scroll-object="portrait">
        ✿
      </span>
      <div data-scroll-object="rise">
        <p className="eyebrow">{t('storyLabel')}</p>
        <h2 id="care-story-title">{t('storyTitle')}</h2>
        <p>{t('storyBody')}</p>
      </div>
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
            <span className="preparation-number" aria-hidden="true">
              0{number}
            </span>
            <div>
              <h3>{t('prepare' + number)}</h3>
              <p>{t('prepare' + number + 'Body')}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function StayPlanning() {
  const { t } = useTranslation();
  return (
    <section data-scroll-scene className="stay-planning" aria-labelledby="planning-title">
      <div data-scroll-object="rise">
        <p className="eyebrow">{t('planningLabel')}</p>
        <h2 id="planning-title">{t('planningTitle')}</h2>
      </div>
      <div data-scroll-object="rise">
        <p>{t('planningBody')}</p>
        <a className="text-link" href="/cancellation-policy/">
          {t('planningLink')} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
