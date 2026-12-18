import { CarePrincipleArtwork } from './marketing-page-artwork';
import { ServiceArtwork, ServiceSymbol } from './marketing-pages';
import { uiText } from './i18n.ts';
import { HomeSpaces, HomeNumbers, HomeStories, HomeServiceExtras } from './marketing-home-sections';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import './cinematic-story.css';
import './human-groomer-hero.css';
import StoryLandscape, { CareSymbol } from './story-landscape';
import { PetPortrait } from './marketing-sections';
import { GardenBlossom } from './garden-art';

const heroPets = {
  dog: '/images/marketing/niu-niu-dog-open-rings-draft.png',
  cat: '/images/marketing/niu-niu-cat-open-rings-draft.png',
  rabbit: '/images/marketing/niu-niu-rabbit-open-rings-draft.png',
};
type HeroPet = keyof typeof heroPets;

export default function MarketingHome() {
  const { t, i18n } = useTranslation();
  const [heroScene, setHeroScene] = useState<{
    selected: HeroPet;
    displayed: HeroPet;
    requested: HeroPet[];
    loaded: HeroPet[];
  }>({ selected: 'dog', displayed: 'dog', requested: ['dog'], loaded: ['dog'] });
  const chapters = [
    { anchor: 'main', label: t('home') },
    { anchor: 'services', label: t('services') },
    { anchor: 'experience', label: t('cinemaExperience') },
    { anchor: 'spaces', label: uiText('ui.marketingHome.ourSpaces', {}, i18n.language) },
    { anchor: 'about', label: t('approach') },
    { anchor: 'numbers', label: uiText('ui.marketingHome.ourStoryInNumbers', {}, i18n.language) },
    { anchor: 'stories', label: uiText('ui.marketingHome.kindWords', {}, i18n.language) },
    { anchor: 'faq', label: t('questions') },
    { anchor: 'contact', label: t('contact') },
  ];
  return (
    <div
      className="home-story cinematic-story"
      data-cinematic-story
      style={{ '--chapter-gaps': chapters.length - 1 } as CSSProperties}
    >
      <div className="cinema-markers" aria-hidden="true">
        {chapters.slice(1).map((chapter, index) => (
          <span
            key={chapter.anchor}
            data-cinema-anchor={chapter.anchor}
            style={{ '--chapter-index': index + 1 } as CSSProperties}
          />
        ))}
      </div>
      <div className="cinematic-stage">
        <StoryLandscape />
        <section
          className="scroll-hero"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="home-title"
        >
          <div className="scene-sticky hero-stage">
            <div className="hero-message" data-scroll-object="hero-copy">
              <p className="eyebrow">{t('homeEyebrow')}</p>
              <h1 id="home-title">
                {t('homeTitle')
                  .split('\n')
                  .map((line, index) => (
                    <span className={index ? 'title-love' : undefined} key={line}>
                      {line}
                    </span>
                  ))}
              </h1>
              <p className="home-lead">{t('homeIntro')}</p>
              <div className="hero-actions">
                <a className="button" href="#services">
                  {t('homeDiscover')} <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
            <div className="hero-world">
              <div className="hero-orbit-track">
                <div className="hero-orbit-wheel">
                  <svg className="hero-paw-orbit" viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="48" pathLength="100" />
                  </svg>
                  {['#e87954', '#9a83c9', '#6cac91', '#df6b9c', '#5aaecd'].map((color, index) => (
                    <div
                      key={color}
                      aria-hidden="true"
                      className="hero-orbit-paw"
                      style={{
                        left: `${50 + Math.cos(-Math.PI / 2 + (index * Math.PI * 2) / 5) * 48}%`,
                        top: `${50 + Math.sin(-Math.PI / 2 + (index * Math.PI * 2) / 5) * 48}%`,
                      }}
                    >
                      <GardenBlossom color={color} />
                    </div>
                  ))}
                </div>
                <div className="world-dog human-groomer-hero">
                  {heroScene.requested.map((pet) => (
                    <div
                      className="hero-pet-scene"
                      data-active={heroScene.displayed === pet || undefined}
                      key={pet}
                    >
                      <img
                        className="hero-scene-frame"
                        src={heroPets[pet]}
                        width="1216"
                        height="1294"
                        alt=""
                        onLoad={() =>
                          setHeroScene((scene) =>
                            scene.loaded.includes(pet)
                              ? scene
                              : {
                                  ...scene,
                                  loaded: [...scene.loaded, pet],
                                  displayed: scene.selected === pet ? pet : scene.displayed,
                                },
                          )
                        }
                        onError={() =>
                          setHeroScene((scene) => ({
                            ...scene,
                            selected: scene.selected === pet ? scene.displayed : scene.selected,
                            requested: scene.requested.filter(
                              (requested) => requested !== pet || requested === scene.displayed,
                            ),
                          }))
                        }
                      />
                      <img
                        className="human-groomer-hero-logo"
                        data-pet={pet}
                        src="/images/marketing/logo.png"
                        alt=""
                      />
                    </div>
                  ))}
                </div>
                <div
                  className="human-groomer-hero-choices"
                  role="group"
                  aria-label={uiText('ui.houseCalendar.pets', {}, i18n.language)}
                >
                  {(['dog', 'cat', 'rabbit'] as const).map((pet) => (
                    <button
                      type="button"
                      key={pet}
                      aria-pressed={heroScene.selected === pet}
                      aria-label={uiText(`common.species.${pet}`, {}, i18n.language)}
                      title={uiText(`common.species.${pet}`, {}, i18n.language)}
                      onClick={() =>
                        setHeroScene((scene) => ({
                          ...scene,
                          selected: pet,
                          displayed: scene.loaded.includes(pet) ? pet : scene.displayed,
                          requested: scene.requested.includes(pet)
                            ? scene.requested
                            : [...scene.requested, pet],
                        }))
                      }
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        {pet === 'dog' && (
                          <>
                            <path d="M7 7C5 3 2 4 2 9v5c0 2 2 3 4 2 1 4 3 6 6 6s5-2 6-6c2 1 4 0 4-2V9c0-5-3-6-5-2a10 10 0 0 0-10 0Z" />
                            <circle cx="9" cy="13" r="1" className="pet-icon-detail" />
                            <circle cx="15" cy="13" r="1" className="pet-icon-detail" />
                            <path className="pet-icon-detail" d="M10 16h4l-2 2z" />
                          </>
                        )}
                        {pet === 'cat' && (
                          <>
                            <path d="M4 10 3 3l6 3a10 10 0 0 1 6 0l6-3-1 7c1 1 2 3 2 5 0 4-4 7-10 7S2 19 2 15c0-2 1-4 2-5Z" />
                            <circle cx="9" cy="13" r="1" className="pet-icon-detail" />
                            <circle cx="15" cy="13" r="1" className="pet-icon-detail" />
                            <path
                              className="pet-icon-detail"
                              d="M10.5 16h3L12 18zM4 16h4v1H4zm12 0h4v1h-4zM10 7h1v3h-1zm3 0h1v3h-1z"
                            />
                          </>
                        )}
                        {pet === 'rabbit' && (
                          <>
                            <path d="M7 10C5 6 5 2 7 2c2 0 3 4 4 7h2c1-3 2-7 4-7 2 0 2 4 0 8 3 1 5 3 5 6 0 4-4 6-10 6S2 20 2 16c0-3 2-5 5-6Z" />
                            <circle cx="9" cy="15" r="1" className="pet-icon-detail" />
                            <circle cx="15" cy="15" r="1" className="pet-icon-detail" />
                            <path className="pet-icon-detail" d="M10.5 18h3L12 20z" />
                          </>
                        )}
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="services"
          className="home-services"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="home-services-title"
        >
          <div className="home-section-intro" data-scroll-object="rise">
            <p className="eyebrow">{t('homeServicesLabel')}</p>
            <h2 id="home-services-title">{t('homeServicesTitle')}</h2>
            <p>{t('homeServicesIntro')}</p>
          </div>
          <a className="service-path" href="/services/#boarding" data-scroll-object="rise">
            <span className="service-path-icon" aria-hidden="true">
              <ServiceArtwork kind="night" placement="home" />
              <ServiceSymbol kind="night" />
            </span>
            <span>
              <h3>{t('night')}</h3>
              <p>{t('homeNightBody')}</p>
            </span>
            <span className="path-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
          <HomeServiceExtras />
        </section>

        <section
          id="experience"
          className="experience-scene"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="experience-title"
        >
          <div className="scene-sticky experience-stage">
            <div className="experience-heading">
              <span className="chapter-number" aria-hidden="true">
                {t('experienceChapter')}
              </span>
              <p className="eyebrow">{t('experienceLabel')}</p>
              <h2 id="experience-title">{t('experienceTitle')}</h2>
              <p>{t('experienceIntro')}</p>
            </div>
            <div
              className="experience-vine vine-left"
              data-scroll-object="leaf-left"
              aria-hidden="true"
            >
              <GardenBlossom />
            </div>
            <div
              className="experience-vine vine-right"
              data-scroll-object="leaf-right"
              aria-hidden="true"
            >
              <GardenBlossom />
            </div>
            <ol className="experience-steps experience-portraits">
              {(['dog', 'cat', 'rabbit'] as const).map((species, index) => (
                <li key={species}>
                  <div className={`experience-pet experience-${species}`} aria-hidden="true">
                    <PetPortrait species={species} experience />
                  </div>
                  <div className="experience-step-copy">
                    <span className="step-marker">0{index + 1}</span>
                    <h3>{t('experience' + (index + 1))}</h3>
                    <p>{t('experience' + (index + 1) + 'Body')}</p>
                  </div>
                </li>
              ))}
            </ol>
            <span className="experience-track" aria-hidden="true">
              <span data-scroll-object="progress" />
            </span>
          </div>
        </section>

        <HomeSpaces />
        <section
          id="about"
          className="home-trust"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="trust-title"
        >
          <div className="home-section-intro" data-scroll-object="rise">
            <p className="eyebrow">{t('trustLabel')}</p>
            <h2 id="trust-title">{t('trustTitle')}</h2>
            <a className="text-link" href="/about/">
              {t('trustLink')} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="trust-principles">
            {[1, 2, 3].map((number) => (
              <article key={number} data-scroll-object="rise">
                <span className="trust-symbol" aria-hidden="true">
                  <CarePrincipleArtwork kind={number} />
                </span>
                <div>
                  <h3>{t('trust' + number)}</h3>
                  <p>{t('trust' + number + 'Body')}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <HomeNumbers />
        <HomeStories />
        <section
          id="faq"
          className="home-questions"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="home-questions-title"
        >
          <div className="question-art" aria-hidden="true">
            <img src="/images/marketing/illustrations/catWindow.webp" alt="" />
            <svg className="question-art-bubbles" viewBox="0 0 240 170" fill="none">
              <path
                d="M26 24h34q10 0 10 10v20q0 10-10 10h-9l-11 8v-8H26q-10 0-10-10V34q0-10 10-10Z"
                fill="#fff3e8"
                stroke="#d4a38b"
                strokeWidth="1.5"
              />
              <path
                d="M37 38q0-7 7-7t7 6q0 4-5 7-3 2-3 5m0 6h.01"
                stroke="#914b35"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M176 79h35q10 0 10 10v19q0 10-10 10h-12v8l-11-8h-12q-10 0-10-10V89q0-10 10-10Z"
                fill="#e3efe2"
                stroke="#a8c3ac"
                strokeWidth="1.5"
              />
              <path
                d="m185 99 6 6 11-13"
                stroke="#42725a"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M201 58v10m-5-5h10M35 125v8m-4-4h8" stroke="#d4a38b" strokeLinecap="round" />
            </svg>
          </div>
          <div data-scroll-object="rise">
            <p className="eyebrow">{t('homeQuestionsLabel')}</p>
            <h2 id="home-questions-title">{t('homeQuestionsTitle')}</h2>
            <p>{t('homeQuestionsBody')}</p>
            <a className="text-link" href="/faqs/">
              {t('homeQuestionsLink')} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section
          id="contact"
          className="home-contact"
          data-cinematic-panel
          data-scroll-scene
          aria-labelledby="home-contact-title"
        >
          <div className="contact-graphic" data-scroll-object="rise" aria-hidden="true">
            <svg viewBox="0 0 144 112" focusable="false">
              <path
                d="M18 31q0-12 12-12h62q12 0 12 12v34q0 12-12 12H49L30 91l5-14h-5q-12 0-12-12Z"
                fill="#eaf4ef"
                stroke="#276956"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="48" cy="49" r="4" fill="#5caa93" />
              <circle cx="62" cy="49" r="4" fill="#5caa93" />
              <circle cx="76" cy="49" r="4" fill="#5caa93" />
              <path
                d="M63 50q0-10 10-10h48q10 0 10 10v32q0 10-10 10h-8l5 13-19-13H73q-10 0-10-10Z"
                fill="#fff0e7"
                stroke="#ad5a42"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M96 78c-16-10-19-18-13-23 5-4 10-1 13 3 3-4 8-7 13-3 6 5 3 13-13 23Z"
                fill="#e37972"
              />
            </svg>
          </div>
          <p className="eyebrow" data-scroll-object="rise">
            {t('homeContactLabel')}
          </p>
          <h2 id="home-contact-title" data-scroll-object="rise">
            {t('homeContactTitle')}
          </h2>
          <p data-scroll-object="rise">{t('homeContactBody')}</p>
          <a className="button contact-status" href="/contact/">
            {t('contact')} ↗
          </a>
        </section>
        <nav className="cinema-rail" aria-label={t('cinemaChapters')}>
          {chapters.map((chapter) => (
            <a
              key={chapter.anchor}
              href={'#' + chapter.anchor}
              title={chapter.label}
              aria-label={chapter.label}
              data-chapter-link
            >
              <span />
            </a>
          ))}
        </nav>
        <div className="cinema-controls">
          <a
            href="#main"
            data-cinema-previous
            aria-label={t('cinemaPrevious')}
            title={t('cinemaPrevious')}
            hidden
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m17 5-10 7 10 7" />
            </svg>
          </a>
          <button
            type="button"
            data-cinema-autoplay
            data-play-label={t('cinemaPlay')}
            data-pause-label={t('cinemaPause')}
            aria-label={t('cinemaPlay')}
            title={t('cinemaPlay')}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path data-play-icon d="m7 5 10 7-10 7Z" />
              <path data-pause-icon d="M7 5v14m10-14v14" />
            </svg>
          </button>
          <span className="cinema-count">
            <span data-cinema-position aria-hidden="true">
              <span data-cinema-count>01</span> / {String(chapters.length).padStart(2, '0')}
            </span>
            <span data-cinema-countdown role="timer" aria-label={t('cinemaTimeLeft')} hidden />
          </span>
          <span className="cinema-progress" aria-hidden="true">
            <span />
          </span>
          <a href="#services" data-cinema-next aria-label={t('cinemaNext')} title={t('cinemaNext')}>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m7 5 10 7-10 7" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
