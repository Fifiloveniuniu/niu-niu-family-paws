import tokens from '../../../packages/brand/marketing-tokens.json';
export const marketingPageBackdrops = {
  about: tokens.colors.roseMist,
  services: tokens.colors.sky,
  pricing: tokens.colors.sand,
  faq: tokens.colors.lavender,
  contact: tokens.colors.mint,
} as const;
/** Original web compositions assembled from approved brand illustrations and editable vectors. */
export default function MarketingPageArtwork({
  kind,
}: {
  kind: keyof typeof marketingPageBackdrops;
}) {
  const c = tokens.colors;
  const corner = tokens.geometry.artRadius;
  return (
    <svg
      className={'marketing-page-artwork marketing-page-artwork-' + kind}
      viewBox="0 0 480 360"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke={c.cocoa} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'services' && (
          <>
            <path
              className="page-artwork-backdrop services-art-backdrop"
              d="M62 176C40 106 96 51 172 48C232 14 350 28 395 87C455 112 465 203 427 266C391 329 301 334 233 318C162 343 71 313 54 253C42 221 49 197 62 176Z"
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <image
              href="/images/marketing/illustrations/playfulFriends.webp"
              x="40"
              y="45"
              width="400"
              height="280"
            />
            <path
              d="M73 88q-14-17-24-5t24 34q35-22 24-34T73 88Z"
              fill={c.peach}
              stroke={c.primary}
            />
            <path d="m402 81 5-14 5 14 14 5-14 5-5 14-5-14-14-5Z" fill={c.white} stroke={c.gold} />
          </>
        )}
        {kind === 'about' && (
          <>
            <path
              className="page-artwork-backdrop"
              d={`M${65 + corner} 305Q65 305 65 ${305 - corner}V195a175 175 0 0 1 350 0v${110 - corner}q0 ${corner} -${corner} ${corner}Z`}
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <path d="M94 309q148-38 294 0" stroke={c.gold} fill="none" />
            <image
              href="/images/marketing/illustrations/careHands.webp"
              x="45"
              y="38"
              width="390"
              height="280"
            />
            <path
              d="M67 88q-19-29-36-10t36 47q53-28 36-47T67 88Z"
              fill={c.peach}
              stroke={c.primary}
            />
            <path d="m408 91 5-16 5 16 16 5-16 5-5 16-5-16-16-5Z" fill={c.butter} stroke={c.gold} />
            <path d="m387 281 9-11m8 20 14-3" stroke={c.gold} />
          </>
        )}
        {kind === 'pricing' && (
          <>
            <rect
              className="page-artwork-backdrop"
              x="35"
              y="35"
              width="410"
              height="290"
              rx="82"
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <g transform="rotate(-8 220 180)">
              <path
                d="M94 64h234v229l-18-10-18 10-18-10-18 10-18-10-18 10-18-10-18 10-18-10-18 10-18-10-18 10Z"
                fill={c.white}
                stroke={c.gold}
              />
              <path d="M126 97h108m-108 20h144" stroke={c.sand} strokeWidth="5" />
            </g>
            <image
              href="/images/marketing/illustrations/sleepySpaniel.webp"
              x="73"
              y="112"
              width="292"
              height="182"
            />
            <g transform="rotate(8 365 139)">
              <rect
                x="321"
                y="94"
                width="87"
                height="90"
                rx="15"
                fill={c.white}
                stroke={c.primary}
              />
              <path d="M321 120h87m-65-35v19m43-19v19" stroke={c.primary} />
              <path d="m345 150 13 13 27-29" fill="none" stroke={c.primary} strokeWidth="5" />
            </g>
            <path d="m386 267 5-14 5 14 14 5-14 5-5 14-5-14-14-5Z" fill={c.white} stroke={c.gold} />
          </>
        )}
        {kind === 'faq' && (
          <>
            <rect
              className="page-artwork-backdrop"
              x="35"
              y="42"
              width="410"
              height="282"
              rx="100"
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <path
              d="M83 44h153a25 25 0 0 1 25 25v48a25 25 0 0 1-25 25h-77l-34 26v-26H83a25 25 0 0 1-25-25V69a25 25 0 0 1 25-25Z"
              fill={c.white}
              stroke={c.plum}
            />
            <path
              d="M143 80c0-21 33-21 33 0 0 14-17 11-17 25m0 15v1"
              stroke={c.plum}
              fill="none"
              strokeWidth="4"
            />
            <path
              d="M289 102h96a24 24 0 0 1 24 24v29a24 24 0 0 1-24 24h-22v22l-27-22h-47a24 24 0 0 1-24-24v-29a24 24 0 0 1 24-24Z"
              fill={c.roseMist}
              stroke={c.primary}
            />
            <path d="m312 141 14 13 27-28" stroke={c.primary} strokeWidth="4" fill="none" />
            <image
              href="/images/marketing/illustrations/kittenYarn.webp"
              x="60"
              y="146"
              width="220"
              height="180"
            />
            <image
              href="/images/marketing/illustrations/rabbitCare.webp"
              x="235"
              y="177"
              width="185"
              height="150"
            />
          </>
        )}
        {kind === 'contact' && (
          <>
            <ellipse
              className="page-artwork-backdrop"
              cx="248"
              cy="194"
              rx="209"
              ry="142"
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <path
              d="M48 255C-2 111 151 20 286 65s191 165 100 233"
              stroke={c.gold}
              strokeDasharray="6 9"
              fill="none"
            />
            <image
              href="/images/marketing/illustrations/puppyMail.webp"
              x="55"
              y="67"
              width="360"
              height="260"
            />
            <g transform="rotate(-14 88 104)">
              <rect
                x="34"
                y="69"
                width="108"
                height="71"
                rx="10"
                fill={c.cream}
                stroke={c.primary}
              />
              <path d="m36 72 51 40 53-40" fill="none" stroke={c.primary} />
            </g>
            <path
              d="M370 76q-17-24-31-8t31 41q45-25 31-41t-31 8Z"
              fill={c.peach}
              stroke={c.primary}
            />
          </>
        )}
      </g>
    </svg>
  );
}

export function MarketingDetailIcon({
  kind,
}: {
  kind: 'heart' | 'phone' | 'chat' | 'tag' | 'question';
}) {
  const paths = {
    heart: 'M12 21C-3 12 4 1 12 8c8-7 15 4 0 13Z',
    phone: 'M6 3 3 6c-1 8 7 16 15 15l3-3-5-4-3 3-6-6 3-3Z',
    chat: 'M21 11a9 9 0 0 1-9 9H8l-5 2 1-6a9 9 0 1 1 17-5ZM8 11h.01M12 11h.01M16 11h.01',
    tag: 'M3 3h9l9 9-9 9-9-9ZM8 8h.01',
    question: 'M9 8a3 3 0 1 1 4 3c-1 1-1 2-1 3m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  };
  return (
    <svg
      className="marketing-detail-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
    </svg>
  );
}

/** Original compact scale graphic for the live pricing component. */
export function PricingCalculatorArtwork() {
  const c = tokens.colors;
  return (
    <svg
      className="pricing-calculator-artwork"
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="80" cy="100" rx="60" ry="10" fill={c.sky} />
      <rect
        x="23"
        y="35"
        width="114"
        height="67"
        rx="16"
        fill={c.cream}
        stroke={c.primary}
        strokeWidth="2"
      />
      <path d="M46 64a34 34 0 0 1 68 0Z" fill={c.butter} stroke={c.primary} strokeWidth="2" />
      <path d="m80 60 15-16" stroke={c.primary} strokeWidth="2" strokeLinecap="round" />
      <circle cx="80" cy="60" r="4" fill={c.primary} />
      <g fill={c.coral}>
        <ellipse cx="62" cy="82" rx="4" ry="5" />
        <ellipse cx="74" cy="78" rx="4" ry="5" />
        <ellipse cx="86" cy="78" rx="4" ry="5" />
        <ellipse cx="98" cy="82" rx="4" ry="5" />
        <path d="M67 92q13-18 26 0 3 9-9 5l-4-1-4 1q-12 4-9-5Z" />
      </g>
      <path d="m125 16 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill={c.sunshine} />
    </svg>
  );
}

/** Small preparation scenes, drawn with the shared brand palette. */
export function PreparationArtwork({ kind }: { kind: number }) {
  const c = tokens.colors;
  const scene = [
    { image: 'sleepySpaniel', backdrop: c.butterLight },
    { image: 'careHands', backdrop: c.sky },
    { image: 'kittenYarn', backdrop: c.roseMist },
    { image: 'puppyMail', backdrop: c.lavender },
  ][kind - 1];
  if (!scene) return null;
  return (
    <svg viewBox="0 0 240 180" className="preparation-artwork" aria-hidden="true" focusable="false">
      <path
        d="M29 104C14 65 48 28 97 27c44-18 105 6 113 51 21 47-17 80-68 77-53 17-110-3-113-51Z"
        fill={scene.backdrop}
      />
      <image
        href={`/images/marketing/illustrations/${scene.image}.webp`}
        x="18"
        y="18"
        width="204"
        height="144"
        preserveAspectRatio="xMidYMid meet"
      />
      <path d="m201 32 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill={c.gold} />
      <circle cx="33" cy="137" r="4" fill={c.peach} />
    </svg>
  );
}

/** Original service-specific symbols for rate headings and downloadable Assets. */
export function PricingServiceIcon({ kind }: { kind: string }) {
  const c = tokens.colors;
  const paths: Record<string, string> = {
    boarding: 'M3 11 12 3l9 8M5 10v11h14V10M9 21v-7h6v7',
    'price2.jpg': 'M3 12h18l-2 7H5ZM6 12V6a3 3 0 0 1 6 0M8 22h.01M17 22h.01M16 5v2m4 0v2',
    'price3.jpg':
      'M8 8 20 20M8 16 20 4M8 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    'price4.jpg': 'M5 10 4 3l6 4h4l6-4-1 7v5a7 7 0 0 1-14 0ZM9 13h.01M16 13h.01M10 17l2 1 2-1',
    package: 'M4 5h16v17H4ZM8 2v6m8-6v6M4 10h16m-12 4h2m4 0h2m-8 4h2m4 0h2',
    other: 'M12 21C-3 12 4 1 12 8c8-7 15 4 0 13Z',
  };
  return (
    <svg
      className="marketing-detail-icon pricing-service-icon"
      data-service={kind}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={c.primary}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind] ?? paths.other} />
    </svg>
  );
}
