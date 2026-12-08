import MarketingPageArtwork, { MarketingDetailIcon } from './marketing-page-artwork';
import { cardIcons, cardIconLicense } from '../../../packages/brand/card-icons.mjs';
import business, { businessContacts, brandText } from './business-brand';
import PublicPrices from './public-prices';
import { localeFor, publicText, uiText, uiValue } from './i18n.ts';
import { marketingPreview } from './marketing-preview';
import { PhotoGallery, StoryQuotes } from './marketing-galleries';
import { usePublicMarketingContent } from './public-marketing-content';
import { useTranslation } from 'react-i18next';
import { CareSymbol } from './story-landscape';
import { GardenBlossom } from './garden-art';

export function serviceContent() {
  const services: {
    id: string;
    name: string;
    tag: string;
    body: string;
    note: string;
    kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
  }[] = uiValue('ui.marketingPages.content1') as {
    id: string;
    name: string;
    tag: string;
    body: string;
    note: string;
    kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
  }[];
  const offered = services.filter((service) => service.id !== 'daycare');
  offered.splice(
    2,
    0,
    {
      id: 'drop-in',
      name: uiText('ui.marketingPages.dropInVisits'),
      tag: uiText('ui.marketingPages.aLittleCareRightAtHome'),
      body: uiText('ui.marketingPages.visitsToProvideCareForYourPetsInTheir'),
      note: uiText('ui.marketingPages.confirmCareTasksServiceAreaVisitLengthAvailabilityAnd'),
      kind: 'visit' as const,
    },
    {
      id: 'dog-walking',
      name: uiText('ui.marketingPages.dogWalking'),
      tag: uiText('ui.marketingPages.aWalkAndALittleCompany'),
      body: uiText('ui.marketingPages.walksForYourDogWithCompanyAlongTheWay'),
      note: uiText('ui.marketingPages.confirmYourDogSNeedsServiceAreaWalkLength'),
      kind: 'walk' as const,
    },
  );
  return offered;
}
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
        dangerouslySetInnerHTML={{ __html: cardIcons[icon as keyof typeof cardIcons] }}
      />
    </svg>
  );
}
export function ServiceArtwork({
  kind,
}: {
  kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
}) {
  const image = {
    day: 'playfulFriends',
    night: 'sleepySpaniel',
    grooming: 'gentleGrooming',
    academy: 'academyPup',
    visit: 'careHands',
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
      <div className="section-heading">
        <p className="eyebrow">{uiText('ui.marketingPages.careNewBeginnings')}</p>
        <h1>{uiText('ui.marketingPages.careForEveryChapter')}</h1>
        <p>{uiText('ui.marketingPages.fromDaysTogetherAndOvernightStaysToFreshCoats')}</p>
      </div>
      <nav className="marketing-topic-links" aria-label={uiText('services')}>
        {serviceContent().map((service) => (
          <a href={'#' + service.id} key={service.id}>
            {service.name}
          </a>
        ))}
      </nav>
      <div className="service-guide-grid">
        {serviceContent().map((service, index) => (
          <article key={service.id} id={service.id}>
            <div className="service-guide-art" data-icon-scene>
              <ServiceArtwork kind={service.kind} />
              <ServiceSymbol kind={service.kind} />
              <span>0{index + 1}</span>
            </div>
            <div className="service-guide-copy">
              <p className="cute-note">{service.tag}</p>
              <h2>{service.name}</h2>
              <p>{service.body}</p>
              <p className="service-detail">{service.note}</p>
              <a className="text-link" href={service.id === 'training' ? '/academy/' : '/pricing/'}>
                {service.id === 'training'
                  ? uiText('ui.marketingPages.exploreTheAcademy')
                  : uiText('ui.marketingPages.pricingUsefulDetails')}{' '}
                ↗
              </a>
            </div>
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
        <div className="marketing-illustrated-heading">
          <div>
            <p className="eyebrow">{uiText('ui.marketingPages.aLittleClarityBeforeYouPlan')}</p>
            <h1>{uiText('ui.marketingPages.goodPlansStartWithClarity')}</h1>
            <p className="page-lead">{uiText('ui.publicPrices.intro')}</p>
          </div>
          <MarketingPageArtwork kind="pricing" />
        </div>
        <nav className="marketing-topic-links" aria-label={uiText('ui.marketingShell.pricing')}>
          <a href="#price-calculator">{uiText('ui.publicCalculator.componentName')}</a>
          <a href="#service-prices">{uiText('ui.marketingShell.servicePrices')}</a>
          <a href="#boarding-packages">{uiText('ui.marketingShell.boardingPackages')}</a>
          <a href="#cancellation-policy">{uiText('ui.marketingShell.cancellationPolicy')}</a>
        </nav>
        <PublicPrices />
        <div className="price-list">
          {serviceContent().map((service, index) => (
            <article key={service.id}>
              <span className="row-number">
                <ServiceSymbol kind={service.kind} />
              </span>
              <div>
                <h2>{service.name}</h2>
                <p>{service.note}</p>
              </div>
              <a
                className="text-link"
                href={service.id === 'training' ? '/academy/' : '/services/#' + service.id}
              >
                {uiText('ui.marketingPages.explore')} ↗
              </a>
            </article>
          ))}
        </div>
        <aside id="boarding-packages" className="package-note">
          <span className="cute-note">
            {uiText('ui.marketingPages.forALittleMoreTimeTogether')}
          </span>
          <h2>{uiText('ui.marketingPages.boardingPackages')}</h2>
          <p>{uiText('ui.publicPrices.packagesPending')}</p>
        </aside>
      </section>
      <section
        className="editorial-page cancellation-section"
        id="cancellation-policy"
        data-scroll-scene
      >
        <p className="eyebrow">{uiText('ui.marketingPages.whenPlansChange')}</p>
        <h2>{uiText('ui.marketingPages.cancellationPolicy')}</h2>
        <p>{uiText('ui.marketingPages.theConfirmedBoardingCancellationTerms')}</p>
        <div className="policy-milestones">
          <article>
            <span className="policy-number">14</span>
            <h3>{uiText('ui.marketingPages.daysAhead')}</h3>
            <p>{uiText('ui.marketingPages.cancellationReceivesAFullRefund')}</p>
          </article>
          <article>
            <span className="policy-number">7</span>
            <h3>{uiText('ui.marketingPages.daysAhead2')}</h3>
            <p>{uiText('ui.marketingPages.cancellationReceivesAHalfRefund')}</p>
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
      <div className="marketing-illustrated-heading">
        <div>
          <p className="eyebrow">{uiText('ui.marketingPages.everyGoodStoryStartsWithHello')}</p>
          <h1>{uiText('ui.marketingPages.letSTalkAboutYourLittleOne')}</h1>
          <p className="page-lead">{uiText('ui.marketingPages.tellUsAboutYourPetTheCareYouRe')}</p>
        </div>
        <MarketingPageArtwork kind="contact" />
      </div>
      <dl className="contact-details">
        {businessContacts(i18n.language).map(({ kind, label, value, href }) => (
          <div key={kind}>
            <dt>
              <MarketingDetailIcon kind={kind === 'phone' ? 'phone' : 'chat'} />
              {label}
            </dt>
            <dd>{href ? <a href={href}>{value}</a> : value}</dd>
          </div>
        ))}
      </dl>
      <p>{brandText(business.card.services, i18n.language)}</p>
      <div className="contact-options">
        <a href="/services/">{uiText('ui.marketingPages.careForMyPet')} ↗</a>
        <a href="/academy/">{uiText('ui.marketingPages.learnToGroom')} ↗</a>
        <a href="/services/#prepare">{uiText('ui.marketingPages.prepareForAFirstVisit')} ↗</a>
      </div>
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
      <p className="eyebrow">{uiText('ui.marketingPages.aLittleLookAround')}</p>
      <h1>{uiText('ui.marketingPages.roomForTheLittleThings')}</h1>
      <p className="page-lead">
        {marketingPreview
          ? uiText('ui.marketingPages.stepIntoThePlacesForEverydayCareFreshCoats')
          : uiText('ui.marketingPages.getToKnowOurCareHomesAndGroomingShop')}
      </p>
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
export function AcademyPage() {
  const { i18n } = useTranslation();
  const zh = i18n.language === 'zh';
  const content = usePublicMarketingContent();
  return (
    <section className="editorial-page academy-page" data-scroll-scene>
      <p className="eyebrow">{uiText('ui.marketingPages.newHandsNewPossibilities')}</p>
      <h1>{uiText('ui.marketingPages.aLittleSparkANewCraft')}</h1>
      <p className="page-lead">
        {uiText('ui.marketingPages.trainingClassesForNewGroomersANewBeginningFor')}
      </p>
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
      <a className="text-link" href="/pricing/">
        {uiText('ui.marketingPages.pricingUsefulDetails2')} ↗
      </a>
    </section>
  );
}
