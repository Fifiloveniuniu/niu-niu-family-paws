import { CarePrincipleArtwork } from './marketing-page-artwork';
import { ServiceArtwork, ServiceSymbol } from './marketing-pages';
import { uiText } from './i18n.ts';
import { HomeSpaces, HomeNumbers, HomeStories, HomeServiceExtras } from './marketing-home-sections';
import { useTranslation } from 'react-i18next';
import type { CSSProperties } from 'react';
import './cinematic-story.css';
import { heroFrameUrl } from './hero-frames';
import StoryLandscape, { CareSymbol } from './story-landscape';
import { PetPortrait } from './marketing-sections';
import { GardenBlossom } from './garden-art';

export default function MarketingHome() {
  const { t, i18n } = useTranslation();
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
            <div className="hero-world" aria-hidden="true">
              <div className="hero-orbit-track">
                <svg className="hero-paw-orbit" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="48" pathLength="100" />
                </svg>
                {['#e87954', '#9a83c9', '#6cac91', '#df6b9c', '#5aaecd'].map((color, index) => (
                  <div
                    key={color}
                    className="hero-orbit-paw"
                    data-orbit-paw={index}
                    style={{
                      left: `${50 + Math.cos(-Math.PI / 2 + (index * Math.PI * 2) / 5) * 48}%`,
                      top: `${50 + Math.sin(-Math.PI / 2 + (index * Math.PI * 2) / 5) * 48}%`,
                    }}
                  >
                    <GardenBlossom color={color} />
                  </div>
                ))}
                <div className="world-dog">
                  <img
                    className="hero-scene-frame"
                    data-hero-frame="0"
                    src={heroFrameUrl(0)}
                    alt=""
                  />
                </div>
              </div>
            </div>
            <div className="scene-caption">
              <span>01 / NIU NIU FAMILY PAWS</span>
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
              <ServiceArtwork kind="night" />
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
            <img src="/images/marketing/illustrations/rabbitCare.webp" alt="" />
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
          <a href="#main" data-cinema-previous hidden>
            {t('cinemaPrevious')} ↑
          </a>
          <span className="cinema-count" aria-hidden="true">
            <span data-cinema-count>01</span> / {String(chapters.length).padStart(2, '0')}
          </span>
          <span className="cinema-progress" aria-hidden="true">
            <span />
          </span>
          <a href="#services" data-cinema-next>
            {t('cinemaNext')} ↓
          </a>
        </div>
      </div>
    </div>
  );
}
