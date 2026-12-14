import marketingTokens from '../../../packages/brand/marketing-tokens.json';
import { serviceContent } from './marketing-services';
import {
  MarketingDetailIcon,
  DogWalkingMark,
  DogWalkingArtwork,
  RefundArtwork,
} from './marketing-page-artwork';
import MarketingPageHeading from './marketing-page-heading';
import { cardIcons, cardIconLicense } from '../../../packages/brand/card-icons.mjs';
import business, { businessContacts } from './business-brand';
import PublicPrices from './public-prices';
import { localeFor, publicText, uiText } from './i18n.ts';
import { marketingPreview } from './marketing-preview';
import { PhotoGallery, StoryQuotes } from './marketing-galleries';
import { servicePhotos } from './marketing-photos';
import { usePublicMarketingContent } from './public-marketing-content';
import { useTranslation } from 'react-i18next';
import { CareSymbol } from './story-landscape';
import { GardenBlossom } from './garden-art';

export function ServiceSymbol({
  kind,
}: {
  kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
}) {
  const icon = {
    day: 'house',
    night: 'house',
    grooming: 'scissors',
    academy: 'graduation-cap',
    visit: 'hand-heart',
    walk: 'footprints',
  }[kind];
  return (
    <svg className={'care-symbol care-symbol-' + kind} viewBox="-2 -2 28 28" aria-hidden="true">
      <metadata>{cardIconLicense}</metadata>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === 'walk' ? (
          <DogWalkingMark />
        ) : kind === 'grooming' ? (
          <>
            <g className="service-scissor-upper">
              <circle cx="6" cy="6" r="3" />
              <path d="M8.12 8.12 12 12M14.8 14.8 20 20" />
            </g>
            <g className="service-scissor-lower">
              <path d="M20 4 8.12 15.88" />
              <circle cx="6" cy="18" r="3" />
            </g>
          </>
        ) : (
          <g dangerouslySetInnerHTML={{ __html: cardIcons[icon as keyof typeof cardIcons] }} />
        )}
      </g>
    </svg>
  );
}
export function ServiceArtwork({
  kind,
}: {
  kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
}) {
  if (kind === 'walk') return <DogWalkingArtwork />;
  const image = {
    day: 'playfulFriends',
    night: 'sleepySpaniel',
    grooming: 'gentleGrooming',
    academy: 'academyPup',
    visit: 'catHammock',
    walk: 'walkTime',
  }[kind];
  return (
    <img
      className="service-illustration"
      src={'/images/marketing/illustrations/' + image + '.webp'}
      alt=""
      width="480"
      height="320"
      loading="lazy"
    />
  );
}
export function ServicesPage() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  return (
    <section data-scroll-scene className="services service-guide">
      <MarketingPageHeading
        kind="services"
        eyebrow={uiText('ui.marketingPages.careNewBeginnings')}
        title={uiText('ui.marketingPages.careForEveryChapter')}
        description={uiText('ui.marketingPages.fromDaysTogetherAndOvernightStaysToFreshCoats')}
      />
      <div className="service-guide-grid">
        {serviceContent().map((service) => (
          <article key={service.id} id={service.id} data-icon-scene>
            <div className="service-guide-art">
              <ServiceArtwork kind={service.kind} />
            </div>
            <div className="service-guide-copy">
              <p className="cute-note">{service.tag}</p>
              <h2 className="service-guide-title">
                <span className="service-title-mark" aria-hidden="true">
                  <ServiceSymbol kind={service.kind} />
                </span>
                <span>{service.name}</span>
              </h2>
              <p>{service.body}</p>
              <p className="service-detail">{service.note}</p>
              <a className="text-link" href={service.id === 'training' ? '/academy/' : '/pricing/'}>
                {service.id === 'training' ? (
                  <>
                    {uiText('ui.marketingPages.exploreTheAcademy')}{' '}
                    <span aria-hidden="true">↗</span>
                  </>
                ) : (
                  uiText('ui.marketingShell.pricing')
                )}
              </a>
            </div>
            {servicePhotos(service.kind).length > 0 && (
              <PhotoGallery
                photos={servicePhotos(service.kind)}
                compact
                heading={service.name}
                galleryId={service.id}
              />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
export function PricingPage() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  return (
    <>
      <section className="editorial-page pricing-page" data-scroll-scene>
        <MarketingPageHeading
          kind="pricing"
          eyebrow={uiText('ui.marketingPages.aLittleClarityForTheirCare')}
          title={uiText('ui.marketingPages.goodPlansStartWithClarity')}
          description={uiText('ui.publicPrices.intro')}
        />
        <PublicPrices />
      </section>
      <section
        className="editorial-page cancellation-section"
        id="cancellation-policy"
        data-scroll-scene
      >
        <h2>
          <svg
            className="policy-title-icon"
            viewBox="0 0 40 40"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="20" cy="20" r="17" fill="var(--marketing-mint)" />
            <path
              d="M12 17a9 9 0 1 1-1 8"
              fill="none"
              stroke="var(--marketing-primary)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="m11 11 1 6 6-1"
              fill="none"
              stroke="var(--marketing-primary)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 14v12m3-9h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4h-5"
              fill="none"
              stroke="var(--marketing-primary)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          {uiText('ui.marketingPages.cancellationPolicy')}
        </h2>
        <div className="policy-milestones">
          <article>
            <RefundArtwork percent={100} />
            <h3>{uiText('ui.marketingPages.cancellationReceivesAFullRefund')}</h3>
            <p className="policy-timing">
              <span className="policy-number">14+</span> {uiText('ui.marketingPages.daysAhead')}
            </p>
          </article>
          <article>
            <RefundArtwork percent={50} />
            <h3>{uiText('ui.marketingPages.cancellationReceivesAHalfRefund')}</h3>
            <p className="policy-timing">
              <span className="policy-number">7–13</span> {uiText('ui.marketingPages.daysAhead')}
            </p>
          </article>
          <article>
            <RefundArtwork percent={0} />
            <h3>{uiText('ui.marketingPages.cancellationReceivesNoRefund')}</h3>
            <p className="policy-timing">
              <span className="policy-number">&lt;7</span> {uiText('ui.marketingPages.daysAhead')}
            </p>
          </article>
        </div>
        <p className="policy-note">
          {marketingPreview
            ? uiText('ui.marketingPages.ifYourPlansChangeLetUsKnowAsSoon')
            : uiText('ui.marketingPages.exactDeadlinesShorterNoticeAndNoShowTermsAnd')}
        </p>
        <a className="text-link" href="/services/">
          {uiText('ui.marketingPages.exploreOurServices')} ↗
        </a>
      </section>
    </>
  );
}
export function ContactPage() {
  const { t, i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  return (
    <section className="editorial-page contact-page" data-scroll-scene>
      <MarketingPageHeading
        kind="contact"
        eyebrow={uiText('ui.marketingPages.everyGoodStoryStartsWithHello')}
        title={uiText('ui.marketingPages.letSTalkAboutYourLittleOne')}
        description={uiText('ui.marketingPages.tellUsAboutYourPetTheCareYouRe')}
      />
      <dl className="contact-details">
        {businessContacts(i18n.language).map(({ kind, label, value, href }) => (
          <div key={kind}>
            <dt>
              <MarketingDetailIcon
                kind={kind === 'phone' ? 'sms' : kind === 'wechat' ? 'wechat' : 'chat'}
              />
              {label}
            </dt>
            <dd>{href ? <a href={href}>{value}</a> : value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function CareHomeArtwork() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <image
        href="/images/marketing/illustrations/cozyReading.webp"
        width="400"
        height="260"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}
export function SpacesPage() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  return (
    <section className="editorial-page spaces-page" data-scroll-scene>
      <MarketingPageHeading
        kind="spaces"
        eyebrow={uiText('ui.marketingPages.aLittleLookAround')}
        title={uiText('ui.marketingPages.roomForTheLittleThings')}
        description={
          marketingPreview
            ? uiText('ui.marketingPages.stepIntoThePlacesForEverydayCareFreshCoats')
            : uiText('ui.marketingPages.getToKnowOurCareHomesAndGroomingShop')
        }
      />
      <div className="space-previews">
        <article id="care-homes">
          <div className="space-illustration" aria-hidden="true">
            <CareHomeArtwork />
          </div>
          <p className="cute-note">{uiText('ui.marketingPages.aHomeAwayFeeling')}</p>
          <h2>{uiText('ui.marketingPages.ourCareHomes')}</h2>
          <p>
            {marketingPreview
              ? uiText('ui.marketingPages.familiarRoutinesAndQuietRestingCornersWithRoomFor')
              : uiText('ui.marketingPages.aCloserLookAtRoomsRestingAreasAndEveryday')}
          </p>
        </article>
        <article id="grooming-shop">
          <div className="space-illustration" aria-hidden="true">
            <ServiceArtwork kind="grooming" />
          </div>
          <p className="cute-note">{uiText('ui.marketingPages.aPlaceForALittlePolish')}</p>
          <h2>{uiText('ui.marketingPages.theGroomingShopEquipment')}</h2>
          <p>
            {marketingPreview
              ? uiText('ui.marketingPages.fromTheWashAreaToTheGroomingTableEvery')
              : uiText('ui.marketingPages.ourGalleryWillIntroduceGroomingStationsWashAreasTools')}
          </p>
        </article>
      </div>
      <div id="space-gallery">
        <PhotoGallery />
      </div>
      <a className="text-link" href="/services/#grooming">
        {uiText('ui.marketingPages.explorePetGrooming')} ↗
      </a>
    </section>
  );
}
const academyIcons = {
  ...cardIcons,
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  identity:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M5 16c0-3 6-3 6 0M14 9h5M14 13h5"/>',
  discount:
    '<path d="M3 12V4h8l10 10-7 7L3 12Z"/><circle cx="8" cy="8" r="1"/><path d="m10 16 5-5M10 11h.01M15 16h.01"/>',
  wash: '<path d="M3 12h18l-2 7H5L3 12ZM6 12V7a3 3 0 0 1 6 0M12 4h4"/><circle cx="16" cy="8" r="1"/><circle cx="19" cy="5" r="1"/>',
  renewal:
    '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a7 7 0 0 1 12-3l3 3M19 15a7 7 0 0 1-12 3l-3-3"/>',
};
function AcademyVisual({ text, label, icon }: { text: string; label: string; icon: string }) {
  return (
    <details className="academy-visual">
      <summary aria-label={text} title={text}>
        <svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">
          <ellipse cx="80" cy="106" rx="59" ry="8" fill={marketingTokens.colors.sky} />
          <rect
            x="20"
            y="88"
            width="120"
            height="15"
            rx="7"
            fill={marketingTokens.colors.mint}
            stroke={marketingTokens.colors.primary}
            strokeWidth="2"
          />
          <circle cx="31" cy="28" r="6" fill={marketingTokens.colors.mint} />
          <path d="m128 18 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill={marketingTokens.colors.sunshine} />
          <circle cx="127" cy="70" r="7" fill={marketingTokens.colors.coral} />
          <circle
            cx="80"
            cy="47"
            r="31"
            fill={
              icon === 'wash' || icon === 'globe'
                ? marketingTokens.colors.sky
                : icon === 'house' || icon === 'clock'
                  ? marketingTokens.colors.butter
                  : icon === 'scissors' || icon === 'discount'
                    ? marketingTokens.colors.lavender
                    : marketingTokens.colors.roseMist
            }
          />
          <g
            transform="translate(46 8) scale(2.7)"
            fill="none"
            stroke={marketingTokens.colors.primary}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <metadata>{cardIconLicense}</metadata>
            <g
              dangerouslySetInnerHTML={{ __html: (academyIcons as Record<string, string>)[icon] }}
            />
          </g>
        </svg>
        <span className="academy-visual-label">{label}</span>
        <span className="academy-visual-plus" aria-hidden="true">
          +
        </span>
      </summary>
      <p>{text}</p>
    </details>
  );
}
export function AcademyPage() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  const content = usePublicMarketingContent();
  return (
    <section className="editorial-page academy-page" data-scroll-scene>
      <MarketingPageHeading
        kind="academy"
        eyebrow={uiText('ui.marketingPages.newHandsNewPossibilities')}
        title={uiText('ui.marketingPages.aLittleSparkANewCraft')}
        description={uiText('ui.marketingPages.trainingClassesForNewGroomersANewBeginningFor')}
      />
      <div className="academy-intro">
        <div className="academy-symbol">
          <ServiceArtwork kind="academy" />
        </div>
        <div>
          <p className="cute-note">{uiText('ui.marketingPages.everyExpertStartsSomewhere')}</p>
          <h2>{uiText('ui.marketingPages.yourLearningJourney')}</h2>
          <p>
            {uiText(
              'ui.marketingPages.courseContentInstructorIntroductionsEquipmentDatesAndFeesWill',
            )}
          </p>
          <a className="text-link" href="/contact/">
            {uiText('ui.marketingPages.stayInTouchAboutClasses')} ↗
          </a>
        </div>
      </div>
      <section className="academy-online" aria-labelledby="academy-online-title">
        <div className="academy-online-copy">
          <p className="cute-note">{uiText('ui.academy.onlineEyebrow')}</p>
          <h2 id="academy-online-title">{uiText('ui.academy.onlineTitle')}</h2>
          <p className="academy-visual-hint">{uiText('ui.academy.visualHint')}</p>
          <div className="academy-visual-grid academy-visual-grid-intro">
            <AcademyVisual
              icon="globe"
              label={uiText('ui.academy.label.online')}
              text={uiText('ui.academy.onlineDescription')}
            />
            <AcademyVisual
              icon="clock"
              label={uiText('ui.academy.label.hours')}
              text={uiText('ui.academy.trainingHours')}
            />
            <AcademyVisual
              icon="hand-heart"
              label={uiText('ui.academy.label.practice')}
              text={uiText('ui.academy.handsOn')}
            />
            <AcademyVisual
              icon="discount"
              label={uiText('ui.academy.label.discount')}
              text={uiText('ui.academy.discounts')}
            />
            <AcademyVisual
              icon="identity"
              label={uiText('ui.academy.label.id')}
              text={uiText('ui.academy.idCheck')}
            />
          </div>
          <a className="text-link" href="/spaces/">
            {uiText('ui.academy.ourSpaces')} ↗
          </a>
          <p className="academy-online-status">{uiText('ui.academy.paidCourses')}</p>
          <a className="text-link" href="/contact/">
            {uiText('ui.academy.onlineContact')} ↗
          </a>
        </div>
        <div className="academy-video">
          <video controls preload="none" aria-label={uiText('ui.academy.videoLabel')} />
          <p>{uiText('ui.academy.videoPlaceholder')}</p>
        </div>
      </section>
      <section className="academy-courses" aria-labelledby="academy-courses-title">
        <p className="cute-note">{uiText('ui.academy.courseEyebrow')}</p>
        <h2 id="academy-courses-title">{uiText('ui.academy.courseTitle')}</h2>
        <p>{uiText('ui.academy.courseDescription')}</p>
        <div className="academy-course-grid">
          <article>
            <div className="academy-image-placeholder" aria-hidden="true">
              <img src="/images/marketing/academy/learning-levels.svg" alt="" />
            </div>
            <h3>{uiText('ui.academy.levels')}</h3>
            <div className="academy-visual-grid">
              <AcademyVisual
                icon="hand-heart"
                label={uiText('ui.academy.label.foundation')}
                text={uiText('ui.academy.sampleFoundation')}
              />
              <AcademyVisual
                icon="scissors"
                label={uiText('ui.academy.label.developing')}
                text={uiText('ui.academy.sampleDeveloping')}
              />
              <AcademyVisual
                icon="graduation-cap"
                label={uiText('ui.academy.label.professional')}
                text={uiText('ui.academy.sampleProfessional')}
              />
            </div>
          </article>
          <article>
            <div className="academy-image-placeholder" aria-hidden="true">
              <img src="/images/marketing/academy/learning-paths.svg" alt="" />
            </div>
            <h3>{uiText('ui.academy.paths')}</h3>
            <div className="academy-visual-grid">
              <AcademyVisual
                icon="scissors"
                label={uiText('ui.academy.label.groomer')}
                text={uiText('ui.academy.sampleGroomer')}
              />
              <AcademyVisual
                icon="house"
                label={uiText('ui.academy.label.owner')}
                text={uiText('ui.academy.sampleOwner')}
              />
            </div>
          </article>
        </div>
        <div className="academy-syllabus">
          <h3>{uiText('ui.academy.syllabusTitle')}</h3>
          <div className="academy-visual-grid academy-visual-grid-syllabus">
            <AcademyVisual
              icon="hand-heart"
              label={uiText('ui.academy.label.safety')}
              text={uiText('ui.academy.syllabus1')}
            />
            <AcademyVisual
              icon="house"
              label={uiText('ui.academy.label.tools')}
              text={uiText('ui.academy.syllabus2')}
            />
            <AcademyVisual
              icon="wash"
              label={uiText('ui.academy.label.bathing')}
              text={uiText('ui.academy.syllabus3')}
            />
            <AcademyVisual
              icon="scissors"
              label={uiText('ui.academy.label.styling')}
              text={uiText('ui.academy.syllabus4')}
            />
            <AcademyVisual
              icon="sms"
              label={uiText('ui.academy.label.clients')}
              text={uiText('ui.academy.syllabus5')}
            />
            <AcademyVisual
              icon="graduation-cap"
              label={uiText('ui.academy.label.assessment')}
              text={uiText('ui.academy.syllabus6')}
            />
          </div>
        </div>
        <p>{uiText('ui.academy.courseDetails')}</p>
      </section>
      <section className="academy-certificate" aria-labelledby="academy-certificate-title">
        <div>
          <p className="cute-note">{uiText('ui.academy.certificateEyebrow')}</p>
          <h2 id="academy-certificate-title">{uiText('ui.academy.certificateTitle')}</h2>
          <div className="academy-visual-grid">
            <AcademyVisual
              icon="graduation-cap"
              label={uiText('ui.academy.label.renewal')}
              text={uiText('ui.academy.certificateDescription')}
            />
            <AcademyVisual
              icon="sms"
              label={uiText('ui.academy.label.sample')}
              text={uiText('ui.academy.certificateSample')}
            />
          </div>
        </div>
        <img
          src="/images/marketing/academy/sample-certificate.svg"
          alt={uiText('ui.academy.certificateAlt')}
        />
      </section>
      <div id="academy-gallery">
        <PhotoGallery student />
      </div>
      <section className="student-stories">
        <p className="eyebrow">{uiText('ui.marketingPages.fromTheLearningRoom')}</p>
        <h2>{uiText('ui.marketingPages.smallStepsGrowingConfidence')}</h2>
        <p>
          {marketingPreview
            ? uiText('ui.marketingPages.fromTheFirstAttemptToALittleMoreConfidence')
            : uiText('ui.marketingPages.studentClassPhotosWorkAndFirstHandStoriesWill')}
        </p>
        <StoryQuotes stories={content.studentStories} student />
      </section>
    </section>
  );
}
