import { useEffect, useState } from 'react';
import marketingTokens from '../../../packages/brand/marketing-tokens.json';
import { serviceContent } from './marketing-services';
import {
  MarketingDetailIcon,
  DogWalkingMark,
  DogWalkingArtwork,
  RefundArtwork,
  PricingServiceIcon,
  CarePreviewArtwork,
  GroomingStudioArtwork,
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
  placement = 'service',
}: {
  kind: 'day' | 'night' | 'grooming' | 'academy' | 'visit' | 'walk';
  placement?: 'service' | 'home' | 'academy';
}) {
  if (kind === 'walk') return <DogWalkingArtwork />;
  const alternate = {
    service: {},
    home: {
      night: 'playfulFriends',
      grooming: 'home-grooming-care',
      academy: 'home-academy-lesson',
    },
    academy: { academy: 'careHands' },
  } satisfies Record<typeof placement, Partial<Record<typeof kind, string>>>;
  const image = {
    day: 'playfulFriends',
    night: 'sleepySpaniel',
    grooming: 'gentleGrooming',
    academy: 'academyPup',
    visit: 'catHammock',
    walk: 'walkTime',
  }[kind];
  const illustration: Partial<Record<typeof kind, string>> = alternate[placement];
  return (
    <img
      className="service-illustration"
      src={'/images/marketing/illustrations/' + (illustration[kind] ?? image) + '.webp'}
      alt=""
      width="480"
      height="320"
      loading="lazy"
    />
  );
}
export function ServicesPage() {
  useTranslation();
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
              {service.kind === 'academy' ? (
                <>
                  <ul className="academy-service-highlights" role="list">
                    {academyServiceHighlights.map(({ kind, label }) => (
                      <li key={kind}>
                        <CarePreviewArtwork kind={kind} />
                        <span>{uiText(label)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="service-detail">{uiText('ui.academy.preview.guidance')}</p>
                </>
              ) : (
                <>
                  <p>{service.body}</p>
                  <p className="service-detail">{service.note}</p>
                </>
              )}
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
          <PricingServiceIcon kind="cancellation" />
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
            <GroomingStudioArtwork />
          </div>
          <p className="cute-note">{uiText('ui.marketingPages.aPlaceForALittlePolish')}</p>
          <h2>{uiText('ui.marketingPages.theGroomingShopEquipment')}</h2>
          <p>{uiText('ui.marketingPages.academyAtFremontStudio')}</p>
          <a className="text-link" href="/academy/">
            {uiText('ui.marketingPages.exploreTheAcademy')} <span aria-hidden="true">↗</span>
          </a>
        </article>
      </div>
      <div id="space-gallery">
        <PhotoGallery />
      </div>
      <section className="spaces-locations" id="locations" aria-labelledby="spaces-locations-title">
        <h2 id="spaces-locations-title">{uiText('ui.marketingPages.ourLocations')}</h2>
        <figure className="academy-bay-map" aria-label={uiText('ui.academy.cityMapLabel')}>
          <div className="academy-bay-canvas">
            <svg viewBox="0 0 680 470" aria-hidden="true">
              <rect width="680" height="470" fill="#fbf5e9" />
              <path d="M0 372q64 38 132 24t142 30q54 35 113 44H0Z" fill="#e8edd9" />
              <path d="M680 0v142q-39-6-58-39t-68-44q-25-4-43-59Z" fill="#f4e4da" />
              <path
                d="M0 0h150c-6 26 9 49 34 56l25 3c6 11 1 21-8 28l-19 6c-4 14 11 23 22 25l20-3c7 12-3 23 0 39 7 22 19 30 29 41 16 19 13 45 35 55 19 8 37 19 47 36 12 22 23 23 38 27 13 3 22-5 17-16-14-25-23-48-43-63-19-14-24-35-32-56-8-28-34-42-30-69 4-24 29-25 49-36 23-12 14-25-8-22-26 5-34 19-60 13-21-6-10-31-29-44C219 6 196 8 191 0Z"
                fill="#c1e1df"
              />
              {/* Simplified incorporated-place boundaries from U.S. Census TIGERweb. */}
              <path
                d="M349 273L349 276L382 289L388 290L389 292L401 289L418 299L422 307L414 310L415 313L423 313L420 313L422 317L418 314L418 316L425 321L426 326L425 331L413 331L413 336L408 335L415 339L377 339L382 340L382 346L357 345L358 354L377 353L383 355L383 361L386 363L383 364L384 367L389 369L393 362L403 362L402 358L391 360L393 355L399 356L399 354L404 352L416 354L416 347L419 348L421 354L425 352L425 354L434 354L430 361L423 360L423 364L418 365L411 376L413 379L419 381L419 385L423 385L423 381L429 381L429 385L438 384L437 390L442 391L437 395L446 400L454 393L462 397L462 401L471 401L480 407L497 405L493 403L496 399L487 396L489 393L486 393L487 395L481 393L483 391L480 389L485 391L486 388L518 390L524 393L526 391L536 395L540 395L527 403L535 409L534 411L526 410L521 412L517 410L516 413L510 409L503 411L503 416L499 419L520 418L522 415L526 415L523 413L528 412L539 415L541 419L539 423L531 420L525 426L522 425L522 430L525 430L510 437L529 444L538 438L531 431L542 428L545 424L549 427L546 428L553 428L555 425L551 419L557 415L549 411L563 403L584 421L588 422L584 424L586 425L594 420L598 422L592 425L594 427L602 422L596 419L599 418L623 422L655 410L655 406L643 406L643 402L625 402L624 395L608 395L602 400L593 403L568 399L577 406L571 409L571 406L564 404L565 401L545 389L556 385L567 384L553 376L557 374L553 371L537 373L534 375L536 376L533 376L521 369L523 367L541 368L549 365L556 368L558 367L553 361L555 358L575 357L572 354L555 356L546 354L544 351L550 350L550 348L535 336L537 332L531 334L520 328L519 323L514 322L514 319L518 319L517 314L513 316L512 312L507 315L500 312L504 319L501 321L491 314L498 314L491 314L487 310L490 308L495 311L493 309L496 308L490 303L496 303L495 301L509 304L508 301L512 303L517 298L523 303L518 292L512 291L512 295L504 294L502 297L496 291L492 295L486 288L487 285L473 287L459 291L452 297L442 296L436 301L425 288L429 286L427 283L430 276L427 271L429 270L424 270L425 267L416 262L413 267L393 267L382 263L355 265L349 267L349 273Z M419 372L420 372L420 372L419 372Z M574 408L574 407L574 408L574 408Z M489 295L489 295L489 295L489 295Z M465 356L466 355L468 357L465 356Z M468 358L470 357L470 358L468 358Z M551 394L554 395L553 396L551 394Z M464 301L466 302L465 302L464 301Z M480 357L484 359L484 361L480 357Z M481 293L484 292L485 293L481 293Z M423 338L429 338L423 339L423 338Z M485 296L486 294L490 297L487 298L485 296Z M509 330L514 328L516 332L512 332L509 330Z M476 289L479 287L485 290L476 289Z M474 351L477 349L482 351L478 353L474 351Z M540 394L545 390L549 395L545 396L540 394Z M500 357L507 356L507 360L512 364L504 362L504 358L500 357Z M466 384L475 384L475 388L467 387L470 385L466 384Z M419 374L421 370L425 373L431 371L430 375L434 377L425 378L425 374L419 374Z M419 346L420 342L425 342L420 340L431 339L429 343L425 343L425 347L420 348L419 346Z M572 410L574 408L586 410L593 415L585 419L572 410Z M497 400L509 402L512 398L501 393L497 400Z M539 301L547 299L541 298L539 301Z M495 310L496 311L497 310L495 310Z M498 316L500 316L499 315L498 316Z M524 369L524 369L524 369L524 369Z M495 309L495 309L495 309L495 309Z"
                fill="#c7dbb8"
                stroke="#7c9c75"
                strokeWidth="1.5"
                fillRule="evenodd"
              />
              <path
                d="M280 222L307 248L345 268L355 265L382 263L393 267L413 267L416 262L425 267L424 270L429 270L458 261L466 256L459 242L460 230L450 220L446 222L441 220L436 214L430 216L432 212L424 207L429 203L420 194L412 195L408 199L394 190L367 207L356 201L346 203L342 198L339 198L337 201L339 208L333 213L313 212L306 215L306 212L297 210L280 222Z M333 237L339 235L334 234L335 225L354 213L369 227L388 235L381 244L385 247L373 250L370 256L364 254L361 258L359 252L341 247L342 239L337 239L333 237Z"
                fill="#c7dbb8"
                stroke="#7c9c75"
                strokeWidth="1.5"
                fillRule="evenodd"
              />
              <path
                d="M74 102c58 20 75 55 106 109s62 73 124 103 120 41 168 74M475 0c-44 52-72 84-78 137s8 83 21 119 20 69 11 144M259 206l113-44"
                fill="none"
                stroke="#fffdf6"
                strokeWidth="4"
                opacity="0.75"
                strokeLinecap="round"
              />
              <g fill="#f4bf63">
                <circle cx="98" cy="54" r="17" />
                <path
                  d="M98 26v-8m0 64v8M70 54h-8m64 0h8"
                  stroke="#f4bf63"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
              <path
                d="M412 62q57 12 139 1M405 155q67 12 162 0M486 42q-8 57 5 100M39 150q57-15 119-16m-74-21q5 24 12 47"
                fill="none"
                stroke="#fffdf6"
                strokeWidth="2"
                opacity="0.7"
                strokeLinecap="round"
              />
              <g
                transform="translate(156 74)"
                fill="none"
                stroke="#bd6758"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M-19 5h48m-42 5V-9m33 19V-9M-13-6q17 23 33 0M-7 1v4m6-1v1m7 0V3m7-2v4" />
              </g>
              <g transform="translate(264 149)">
                <path d="M-12 10h32l-6 5H-7z" fill="#f6e8cd" />
                <path d="M1 8V-9l-10 17zm3 0V-5l10 13z" fill="#fff9e8" />
                <path
                  d="M-16 20q6 4 12 0m8 0q6 4 12 0"
                  fill="none"
                  stroke="#78b0ac"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
              <g
                transform="translate(241 293)"
                stroke="#536d59"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <path d="M-12 1h33v16h-33z" fill="#f4d6ac" />
                <path d="M-15 3 3-11 24 3Z" fill="#bd7965" />
                <path d="M0 17V8h8v9m3-10h5v5h-5z" fill="#a9d2ce" />
              </g>
              <g fill="#77a276">
                <path d="M52 221q-8-5-4-14t9 2q4 9-5 12m17 10q-10-7-4-17t10 2q3 10-6 15m18-7q-8-5-4-14t9 3q2 9-5 11m461 15q-10-6-4-17t10 3q4 11-6 14m17 12q-10-7-5-17t11 3q3 10-6 14" />
                <path
                  d="M52 217v9m17 0v10m18-16v10m461 4v10m17 1v11"
                  stroke="#597457"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
              <g fill="#80a87c">
                <path d="M469 98q-12-7-5-19t12 4q4 12-7 15m22 6q-10-6-7-16t12 2q5 12-5 14m-19 262q-13-8-5-21t13 4q4 13-8 17m24 8q-10-8-5-17t11 2q4 11-6 15" />
                <path
                  d="m469 91-1 13m23-8 1 12m-20 249-2 15m26-5 1 13"
                  stroke="#597457"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
              <g fill="none" stroke="#7faeaa" strokeWidth="1.5" strokeLinecap="round" opacity=".7">
                <path d="M93 61q6 4 12 0t12 0M65 107q6 4 12 0t12 0M111 149q6 4 12 0t12 0M150 185q6 4 12 0t12 0M191 231q6 4 12 0t12 0" />
              </g>
              <defs>
                <clipPath id="academy-bay-logo-clip">
                  <ellipse cx="118" cy="331" rx="46" ry="47" />
                </clipPath>
              </defs>
              <circle cx="118" cy="331" r="51" fill="#fffaf1" stroke="#e4cabc" strokeWidth="1.5" />
              <image
                href={business.logo}
                x="66.1"
                y="278.6"
                width="104"
                height="104"
                clipPath="url(#academy-bay-logo-clip)"
              />
              <g fill="#d99684">
                <path d="M42 301c-8-4-5-11 0-6 5-5 8 2 0 6Zm110 26c-8-4-5-11 0-6 5-5 8 2 0 6Z" />
              </g>
              <g fill="none" stroke="#78966e" strokeWidth="1.6" strokeLinecap="round">
                <path d="M55 411v13m-5-8 5 4 6-6m123 7v12m-5-7 5 3 5-6m421-265v15m-5-9 5 4 5-5" />
                <path d="M64 430q7-5 14-3m125 16q8-5 16-2m395-256q7-5 15-2" opacity=".55" />
              </g>
              <g fill="#dc9784">
                <circle cx="55" cy="409" r="3.5" />
                <circle cx="184" cy="419" r="3.5" />
                <circle cx="610" cy="156" r="3.5" />
              </g>
              <g transform="translate(579 89)">
                <path d="M-25 12Q-11 7 1-9q10-11 24 4l13 17Z" fill="#e0e9d5" />
                <path d="M-11 12 7 2q12-8 24 0l13 10Z" fill="#c7dbb8" />
                <path d="M-21 16q32 4 65 0" fill="none" stroke="#a5bb96" strokeLinecap="round" />
              </g>
              <g transform="translate(604 257)" strokeLinecap="round" strokeLinejoin="round">
                <path d="M-30 17q25-10 59 0" fill="none" stroke="#d6dfc5" strokeWidth="3" />
                <path d="M-8 13 0-13l8 26Z" fill="#f4d6ac" stroke="#a37b62" strokeWidth="1.5" />
                <path d="m-12-24 24 24m0-24-24 24" stroke="#a37b62" strokeWidth="1.6" />
                <path
                  d="m-12-24 6 3m18-3-3 6m3 18-6-3m-18 3 3-6"
                  stroke="#a37b62"
                  strokeWidth="2.5"
                />
                <circle cy="-12" r="2.5" fill="#bd7965" />
                <path d="M-2 13V7h4v6" fill="#a37b62" />
              </g>
              <g fill="none" strokeLinecap="round">
                <path
                  d="M296 257q5 3 10 0m10 24q5 3 10 0m-5 13q4 2 8 0"
                  stroke="#7faeaa"
                  strokeWidth="1.5"
                />
                <path
                  d="M278 336q8 1 11 8m-5-1q5-3 5-9m14 13q2-6 7-7m-4 3q-4-3-4-7"
                  stroke="#8ba581"
                  strokeWidth="1.6"
                />
              </g>
              <g>
                <rect
                  x="145"
                  y="14"
                  width="390"
                  height="52"
                  rx="26"
                  fill="#fffaf0"
                  stroke="#d8bda6"
                  strokeWidth="1.5"
                />
                <path
                  d="M160 42q4-4 8 0t8 0m328 0q4-4 8 0t8 0"
                  fill="none"
                  stroke="#78aaa0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="170" cy="34" r="2" fill="#dc9784" />
                <circle cx="510" cy="34" r="2" fill="#dc9784" />
                <text
                  className="academy-bay-map-label"
                  x="340"
                  y="40"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#326662"
                >
                  {uiText('ui.academy.bayAreaLabel')}
                </text>
              </g>
            </svg>
            <BayAreaMapPins />
          </div>
          <ol className="academy-bay-partners" role="list">
            {bayAreaPartners.map(({ city, service, href }, index) => (
              <li key={city}>
                <a className="academy-bay-location-link" href={href}>
                  <span className="academy-bay-index">{index + 1}</span>
                  <BayAreaServiceIcon service={service} />
                  <span className="academy-bay-pin-copy">
                    <strong>{uiText(city)}</strong>
                    <span>{uiText(service)}</span>
                  </span>
                  <BayAreaLinkArrow />
                </a>
              </li>
            ))}
          </ol>
        </figure>
      </section>
      <a className="text-link" href="/services/#grooming">
        {uiText('ui.marketingPages.explorePetGrooming')} ↗
      </a>
    </section>
  );
}
const academyIcons = {
  ...cardIcons,
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  discount:
    '<path d="M3 12V4h8l10 10-7 7L3 12Z"/><circle cx="8" cy="8" r="1"/><path d="m10 16 5-5M10 11h.01M15 16h.01"/>',
  wash: '<path d="M3 12h18l-2 7H5L3 12ZM6 12V7a3 3 0 0 1 6 0M12 4h4"/><circle cx="16" cy="8" r="1"/><circle cx="19" cy="5" r="1"/>',
  renewal:
    '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a7 7 0 0 1 12-3l3 3M19 15a7 7 0 0 1-12 3l-3-3"/>',
  learning:
    '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M10 7l5 3-5 3Z"/>',
  mentorship:
    '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2c0-4 12-4 12 0v2M14 15c4-1 8 0 8 3v2M10 12l3 3 3-3"/>',
  foundation:
    '<path d="M3 20h18M5 20v-5h4v5M10 20v-9h4v9M15 20V7h4v13"/><path d="M4 9l4-4 4 3 7-5"/>',
  development: '<path d="M4 19h16M6 19V9l6-5 6 5v10M9 14l2 2 4-5"/>',
  expert: '<circle cx="12" cy="9" r="6"/><path d="m8 14-1 7 5-3 5 3-1-7M9 9l2 2 4-4"/>',
  groomer:
    '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M7 6l13 13M7 18 20 5M11 10l2 2"/><path d="M16 3h5M19 1v4"/>',
  salon:
    '<path d="M3 10h18l-2-6H5l-2 6ZM5 10v10h14V10M9 20v-6h6v6M3 10c0 3 4 3 4 0 0 3 4 3 5 0 1 3 5 3 5 0 0 3 4 3 4 0"/>',
  safety:
    '<path d="M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5l-8-3Z"/><path d="M9 12c1-2 5-2 6 0 1 3-2 4-3 3-1 1-4 0-3-3ZM8 9h.01M11 7h.01M14 7h.01M17 9h.01"/>',
  equipment: '<path d="M5 8h14l-1 12H6L5 8ZM8 8V5h8v3M8 13h8M8 16h5"/><path d="M3 3v4M21 3v4"/>',
  bathing:
    '<path d="M3 12h18l-2 7H5L3 12ZM6 12V7a3 3 0 0 1 6 0M13 5h4"/><circle cx="16" cy="9" r="1"/><circle cx="20" cy="6" r="1"/>',
  finishing:
    '<path d="M4 4l15 15M4 20 19 5"/><circle cx="4" cy="3" r="2"/><circle cx="4" cy="21" r="2"/><path d="M18 2v4M16 4h4M19 12v4M17 14h4"/>',
  clients: '<path d="M3 4h18v12H9l-5 4v-4H3V4ZM7 8h10M7 11h7"/><path d="M16 19h5M18.5 17v4"/>',
  evaluation: '<path d="M6 3h12v18H6zM9 3V2h6v1M9 8h6M9 12h6M9 16l2 2 4-4"/>',
  renewaltest: '<circle cx="12" cy="12" r="8"/><path d="M12 6v6l4 2M17 3h4v4M7 21H3v-4"/>',
  certificate:
    '<rect x="3" y="3" width="18" height="14" rx="1"/><path d="M7 7h10M7 10h6M7 13h4M15 14l2 2 2-2v7l-2-1-2 1z"/>',
};
// Each subject has its own compact scene, using the same illustration palette as Pricing.
const academyScenes: Record<string, string> = {
  learning:
    '<rect x="24" y="17" width="112" height="75" rx="12" fill="#d4ecfa"/><path d="M66 100h28M80 92v8"/><rect x="111" y="70" width="28" height="24" rx="5" fill="#ffecae"/><path d="m122 76 9 6-9 6z" fill="#e87954"/>',
  clock:
    '<path d="M41 19h78v82H41z" fill="#fff8ef"/><path d="M41 38h78V25a6 6 0 0 0-6-6H47a6 6 0 0 0-6 6z" fill="#ffdfd4"/><path d="M55 12v16M105 12v16M51 87h18M94 87h14"/><circle cx="116" cy="88" r="11" fill="#ffecae"/>',
  mentorship:
    '<path d="M24 95h112v7H24z" fill="#bfe2cf"/><path d="M29 90V67q0-23 21-23M131 90V67q0-23-21-23" fill="#fff8ef"/><path d="M35 47q5-12 15 0M110 47q10-12 15 0" fill="#e87954"/><path d="M48 97h64"/>',
  discount:
    '<path d="M22 32h83l30 29-30 30H22z" fill="#e6d6f6"/><circle cx="120" cy="61" r="5" fill="#fff8ef"/><path d="M22 49v24M32 37v13M32 72v13"/><path d="M108 22h25v18" fill="#ffecae"/>',
  identity:
    '<rect x="21" y="23" width="112" height="70" rx="11" fill="#d4ecfa"/><path d="M21 39h112"/><rect x="32" y="48" width="35" height="34" rx="6" fill="#fff8ef"/><circle cx="49.5" cy="59" r="5" fill="#ffdfd4"/><path d="M39 75c0-10 21-10 21 0Z" fill="#bfe2cf"/><path d="M79 53h40M79 64h33M79 75h17"/><circle cx="124" cy="86" r="16" fill="#bfe2cf"/><path d="m117 86 5 5 9-10" stroke-width="3"/>',
  foundation:
    '<path d="M22 99h34V82h29V64h28V46h25v53z" fill="#bfe2cf"/><path d="M22 99h116"/><path d="M25 75v-8h18v8M111 35l7-9 7 9" fill="#ffecae"/>',
  development:
    '<path d="M23 92V48l57-27 57 27v44" fill="#ffecae"/><path d="M15 50 80 18l65 32M37 92h86"/><path d="M108 67h18v22h-18z" fill="#d4ecfa"/><path d="M113 74h8M113 80h8"/>',
  expert:
    '<path d="m48 73-5 30 24-11 13 8 13-8 24 11-5-30" fill="#e6d6f6"/><circle cx="80" cy="55" r="39" fill="#ffecae"/><path d="M31 30l-7-7M129 30l7-7M80 7v9"/>',
  groomer:
    '<path d="M24 91q56 18 112 0" fill="#d4ecfa"/><path d="M30 29v46M24 29h12M124 28v48M118 28h12"/><rect x="114" y="72" width="21" height="19" rx="5" fill="#ffdfd4"/><path d="M118 79h13M118 84h10"/>',
  salon:
    '<path d="M31 48h98v48H31z" fill="#fff8ef"/><path d="M24 47h112l-9-23H33z" fill="#ffecae"/><path d="M24 47q7 12 14 0 7 12 14 0 7 12 14 0M94 47q7 12 14 0 7 12 14 0 7 12 14 0" fill="#ffdfd4"/><path d="M104 96V76h14v20" fill="#bfe2cf"/>',
  safety:
    '<path d="M80 14 34 31v29q0 29 46 47 46-18 46-47V31z" fill="#bfe2cf"/><path d="M39 39 27 32M121 39l12-7M47 91l-9 8M113 91l9 8"/>',
  equipment:
    '<rect x="29" y="42" width="102" height="54" rx="10" fill="#ffdfd4"/><path d="M58 42v-9q0-7 7-7h30q7 0 7 7v9M29 60h102"/><rect x="112" y="73" width="12" height="15" rx="3" fill="#ffecae"/>',
  bathing:
    '<path d="M25 69h110l-7 26H32z" fill="#d4ecfa"/><path d="M38 69V38q0-15 15-15h4M125 96l6 8M35 96l-6 8"/><circle cx="118" cy="30" r="8" fill="#fff8ef"/><circle cx="102" cy="20" r="4" fill="#fff8ef"/>',
  finishing:
    '<path d="M29 94h102"/><path d="M41 94V65q0-37 39-43 39 6 39 43v29" fill="#e6d6f6"/><path d="m26 27 3 8 8 3-8 3-3 8-3-8-8-3 8-3zM132 56l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffecae"/>',
  clients:
    '<path d="M24 24h112v63H92l-18 16V87H24z" fill="#ffdfd4"/><path d="M32 32h19M109 32h19M37 77h12M111 77h12"/><circle cx="125" cy="95" r="8" fill="#bfe2cf"/>',
  evaluation:
    '<rect x="36" y="16" width="88" height="88" rx="9" fill="#fff8ef"/><rect x="65" y="10" width="30" height="14" rx="5" fill="#bfe2cf"/><path d="M47 35h10M103 35h10M47 86h10M103 86h10"/><circle cx="116" cy="92" r="9" fill="#ffecae"/>',
  renewaltest:
    '<path d="M43 35a46 46 0 0 1 76 8l6 11M117 28l8 26 14-13M117 85a46 46 0 0 1-76-8l-6-11M43 92 35 66 21 79" fill="#d4ecfa" stroke-width="4"/><circle cx="80" cy="60" r="34" fill="#fff8ef"/>',
  certificate:
    '<path d="M27 22h106v70H27z" fill="#fff8ef"/><path d="M34 29h92v56H34z" stroke="#b6814f"/><path d="M110 75v27l10-6 10 6V75" fill="#ffdfd4"/><circle cx="120" cy="73" r="11" fill="#ffecae"/>',
};
const academyServiceHighlights = [
  { kind: 'video', label: 'ui.academy.preview.video' },
  { kind: 'hours', label: 'ui.academy.preview.hours' },
  { kind: 'practice', label: 'ui.academy.label.practice' },
] as const;

function AcademyIllustration({ icon }: { icon: string }) {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g
        fill="none"
        stroke={marketingTokens.colors.primary}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: academyScenes[icon] || '' }}
      />
      {icon !== 'identity' && (
        <g
          transform="translate(54 32) scale(2.15)"
          fill="none"
          stroke={marketingTokens.colors.primary}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <metadata>{cardIconLicense}</metadata>
          <g
            dangerouslySetInnerHTML={{
              __html: (academyIcons as Record<string, string>)[icon],
            }}
          />
        </g>
      )}
    </svg>
  );
}

function AcademyVisual({ text, label, icon }: { text: string; label: string; icon: string }) {
  return (
    <details
      className="academy-visual"
      onToggle={(event) => {
        const card = event.currentTarget;
        if (card.open) {
          card.style.setProperty('--academy-card-left', `${card.getBoundingClientRect().left}px`);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.currentTarget.open = false;
      }}
      onMouseEnter={(event) => {
        if (matchMedia('(hover: hover)').matches) event.currentTarget.open = true;
      }}
      onMouseLeave={(event) => {
        if (matchMedia('(hover: hover)').matches) event.currentTarget.open = false;
      }}
    >
      <summary className="academy-visual-trigger" aria-label={text} title={text}>
        <span className="academy-visual-content">
          <AcademyIllustration icon={icon} />
          <span className="academy-visual-label">{label}</span>
        </span>
        <span className="academy-visual-chevron" aria-hidden="true" />
      </summary>
      <p>{text}</p>
    </details>
  );
}
function AcademyCertificatePreview({ language }: { language: string }) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('XXXXX');
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void Promise.all([import('./auth-client'), import('firebase/auth')])
      .then(([{ auth }, { onIdTokenChanged }]) => {
        if (active)
          unsubscribe = onIdTokenChanged(
            auth,
            (user) => setName(user?.displayName?.trim() || ''),
            () => setName(''),
          );
      })
      .catch(() => {
        if (active) setName('');
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  useEffect(() => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    setNumber(Array.from(bytes, (value) => alphabet[value % alphabet.length]).join(''));
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const now = new Date();
      setToday(now);
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(update, next.getTime() - now.getTime() + 50);
    };
    update();
    return () => clearTimeout(timer);
  }, []);
  const recipient = name || uiText('ui.academy.certificateYou', {}, language);
  const date = today
    ? new Intl.DateTimeFormat(localeFor(language), {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(today)
    : '';
  return (
    <div
      className="academy-certificate-preview"
      role="img"
      aria-label={`${uiText('ui.academy.certificateAlt', {}, language)}: ${recipient}${date ? ', ' + date : ''}`}
    >
      <img src="/images/marketing/academy/sample-certificate.svg" alt="" />
      <svg
        viewBox="0 0 1000 700"
        aria-hidden="true"
        className="academy-certificate-personalization"
      >
        <text
          x="500"
          y="393"
          textAnchor="middle"
          fill="#285B4C"
          fontFamily="Georgia,serif"
          fontStyle="italic"
          fontSize="36"
          textLength={recipient.length > 24 ? 430 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {recipient}
        </text>
        <text
          x="285"
          y="548"
          textAnchor="middle"
          fill="#525B50"
          fontFamily="Arial,sans-serif"
          fontSize="15"
        >
          {date}
        </text>
        <text
          x="715"
          y="548"
          textAnchor="middle"
          fill="#525B50"
          fontFamily="Arial,sans-serif"
          fontSize="15"
        >
          {number}
        </text>
      </svg>
    </div>
  );
}
// Positions use the 680 × 470 illustrated Bay Area viewBox.
const bayAreaPartners = [
  {
    city: 'ui.academy.bayFremont',
    service: 'ui.academy.bayGrooming',
    href: '/services/#grooming',
    x: 387,
    y: 221,
  },
  {
    city: 'ui.academy.baySanJose',
    service: 'ui.academy.bayBoarding',
    href: '/services/#boarding',
    x: 455,
    y: 331,
  },
] as const;

function BayAreaServiceIcon({ service }: { service: (typeof bayAreaPartners)[number]['service'] }) {
  return (
    <svg
      className="academy-bay-service-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {service === 'ui.academy.bayGrooming' ? (
        <>
          <circle cx="6" cy="7" r="3" />
          <circle cx="6" cy="17" r="3" />
          <path d="m8.5 8.5 12 9.5m-12-2.5 12-9.5" />
        </>
      ) : (
        <>
          <path d="M5 12V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" />
          <path d="M3 14a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
        </>
      )}
    </svg>
  );
}

function BayAreaLinkArrow() {
  return (
    <span className="academy-bay-pin-arrow" aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="none">
        <path
          d="m6 4 4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function BayAreaMapPins() {
  const [openPin, setOpenPin] = useState<string | null>(null);

  return bayAreaPartners.map(({ city, service, href, x, y }, index) => {
    const open = openPin === city;
    const popoverId = `bay-location-${index + 1}`;
    const close = () => setOpenPin((current) => (current === city ? null : current));

    return (
      <div
        key={city}
        className="academy-bay-marker"
        style={{ left: `${(x / 680) * 100}%`, top: `${(y / 470) * 100}%` }}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setOpenPin(city);
        }}
        onPointerLeave={(event) => {
          if (
            event.pointerType === 'mouse' &&
            !event.currentTarget.contains(document.activeElement)
          ) {
            close();
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            event.stopPropagation();
            event.currentTarget.querySelector('button')?.focus();
            close();
          }
        }}
      >
        <button
          type="button"
          className="academy-bay-pin-trigger"
          aria-label={`${uiText(city)} · ${uiText(service)}`}
          aria-expanded={open}
          aria-controls={popoverId}
          onClick={(event) => {
            const pointer = event.nativeEvent;
            if (pointer instanceof PointerEvent && pointer.pointerType === 'mouse') {
              setOpenPin(city);
            } else {
              setOpenPin((current) => (current === city ? null : city));
            }
          }}
        >
          <svg viewBox="-14 -36 28 36" aria-hidden="true">
            <path d="M0 0q-14-10-14-22a14 14 0 0 1 28 0q0 12-14 22Z" />
            <text y="-17" textAnchor="middle" fill="white" fontSize="14" fontWeight="700">
              {index + 1}
            </text>
          </svg>
        </button>
        <div className="academy-bay-pin-dropdown" id={popoverId} hidden={!open}>
          <a className="academy-bay-pin-card" href={href}>
            <BayAreaServiceIcon service={service} />
            <span className="academy-bay-pin-copy">
              <strong>{uiText(city)}</strong>
              <span>{uiText(service)}</span>
            </span>
            <BayAreaLinkArrow />
          </a>
        </div>
      </div>
    );
  });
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
          <ServiceArtwork kind="academy" placement="academy" />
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
      <section
        className="academy-online"

        aria-labelledby="academy-online-title"
      >
        <div className="academy-online-copy">
          <p className="cute-note">{uiText('ui.academy.onlineEyebrow')}</p>
          <h2 id="academy-online-title">{uiText('ui.academy.onlineTitle')}</h2>
          <p className="academy-visual-hint">{uiText('ui.academy.visualHint')}</p>
          <div className="academy-visual-grid academy-visual-grid-intro">
            <AcademyVisual
              icon="learning"
              label={uiText('ui.academy.label.online')}
              text={uiText('ui.academy.onlineDescription')}
            />
            <AcademyVisual
              icon="clock"
              label={uiText('ui.academy.label.hours')}
              text={uiText('ui.academy.trainingHours')}
            />
            <AcademyVisual
              icon="mentorship"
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
                icon="foundation"
                label={uiText('ui.academy.label.foundation')}
                text={uiText('ui.academy.sampleFoundation')}
              />
              <AcademyVisual
                icon="development"
                label={uiText('ui.academy.label.developing')}
                text={uiText('ui.academy.sampleDeveloping')}
              />
              <AcademyVisual
                icon="expert"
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
                icon="groomer"
                label={uiText('ui.academy.label.groomer')}
                text={uiText('ui.academy.sampleGroomer')}
              />
              <AcademyVisual
                icon="salon"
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
              icon="safety"
              label={uiText('ui.academy.label.safety')}
              text={uiText('ui.academy.syllabus1')}
            />
            <AcademyVisual
              icon="equipment"
              label={uiText('ui.academy.label.tools')}
              text={uiText('ui.academy.syllabus2')}
            />
            <AcademyVisual
              icon="bathing"
              label={uiText('ui.academy.label.bathing')}
              text={uiText('ui.academy.syllabus3')}
            />
            <AcademyVisual
              icon="finishing"
              label={uiText('ui.academy.label.styling')}
              text={uiText('ui.academy.syllabus4')}
            />
            <AcademyVisual
              icon="clients"
              label={uiText('ui.academy.label.clients')}
              text={uiText('ui.academy.syllabus5')}
            />
            <AcademyVisual
              icon="evaluation"
              label={uiText('ui.academy.label.assessment')}
              text={uiText('ui.academy.syllabus6')}
            />
          </div>
        </div>
        <p>{uiText('ui.academy.courseDetails')}</p>
      </section>
      <section
        className="academy-certificate"

        aria-labelledby="academy-certificate-title"
      >
        <div>
          <p className="cute-note">{uiText('ui.academy.certificateEyebrow')}</p>
          <h2 id="academy-certificate-title">{uiText('ui.academy.certificateTitle')}</h2>
          <div className="academy-visual-grid">
            <AcademyVisual
              icon="renewaltest"
              label={uiText('ui.academy.label.renewal')}
              text={uiText('ui.academy.certificateDescription')}
            />
            <AcademyVisual
              icon="certificate"
              label={uiText('ui.academy.label.sample')}
              text={uiText('ui.academy.certificateSample')}
            />
          </div>
        </div>
        <AcademyCertificatePreview language={i18n.language} />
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
