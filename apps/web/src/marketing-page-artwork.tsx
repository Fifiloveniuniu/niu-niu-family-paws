import { cardIcons, cardIconLicense } from '../../../packages/brand/card-icons.mjs';
import tokens from '../../../packages/brand/marketing-tokens.json';
export const marketingPageBackdrops = {
  about: tokens.colors.roseMist,
  services: tokens.colors.sky,
  pricing: tokens.colors.sand,
  faq: tokens.colors.lavender,
  contact: tokens.colors.mint,
  spaces: tokens.colors.butterLight,
  academy: tokens.colors.peach,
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
        {kind === 'spaces' && (
          <>
            <path
              className="page-artwork-backdrop"
              d="M57 185C36 91 121 38 214 46C321 18 429 74 430 180C452 277 354 330 245 315C134 339 43 290 57 185Z"
              fill={marketingPageBackdrops.spaces}
              stroke="none"
            />
            <image
              href="/images/marketing/illustrations/spacesHouse.webp"
              x="70"
              y="20"
              width="340"
              height="310"
            />
          </>
        )}
        {kind === 'academy' && (
          <>
            <path
              className="page-artwork-backdrop"
              d="M57 185C36 91 121 38 214 46C321 18 429 74 430 180C452 277 354 330 245 315C134 339 43 290 57 185Z"
              fill={marketingPageBackdrops.academy}
              stroke="none"
            />
            <image
              href="/images/marketing/illustrations/groomingTools.webp"
              x="42"
              y="48"
              width="396"
              height="276"
            />
          </>
        )}

        {kind === 'services' && (
          <>
            <path
              className="page-artwork-backdrop services-art-backdrop"
              d="M62 176C40 106 96 51 172 48C232 14 350 28 395 87C455 112 465 203 427 266C391 329 301 334 233 318C162 343 71 313 54 253C42 221 49 197 62 176Z"
              fill={marketingPageBackdrops[kind]}
              stroke="none"
            />
            <image
              href="/images/marketing/illustrations/carePets.webp"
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
              href="/images/marketing/illustrations/founderGroomer.webp"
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
            <image
              href="/images/marketing/illustrations/pricingReceipt.webp"
              x="34"
              y="0"
              width="412"
              height="360"
            />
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
              href="/images/marketing/illustrations/quietFriends.webp"
              x="60"
              y="146"
              width="360"
              height="180"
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
  kind: 'heart' | 'sms' | 'wechat' | 'chat' | 'tag' | 'question';
}) {
  if (kind === 'wechat')
    return (
      <svg
        className="marketing-detail-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="currentColor"
      >
        <metadata>{cardIconLicense}</metadata>
        <g dangerouslySetInnerHTML={{ __html: cardIcons.wechat }} />
      </svg>
    );
  const paths = {
    heart: 'M12 21C-3 12 4 1 12 8c8-7 15 4 0 13Z',
    sms: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 1-2ZM7 9h10M7 13h7',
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

/** Recognizable leashed dog for compact service labels and estimate choices. */
export function DogWalkingMark({ color = 'currentColor' }: { color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13h8l2-5h3l1 4h3v3h-5l-1 6h-2l-1-5H8l-2 5H4l2-8-3-2-1-3M15 8v4" />
      <path d="M15 8C12 8 12 3 8 3H6" />
      <ellipse cx="4" cy="3" rx="2" ry="1.5" />
      <circle cx="18" cy="11" r=".4" fill={color} stroke="none" />
    </g>
  );
}

/** Painterly walking scene matches the existing storybook illustration library. */
export function DogWalkingArtwork() {
  return (
    <svg
      className="service-illustration dog-walking-artwork"
      viewBox="0 0 240 180"
      aria-hidden="true"
      focusable="false"
    >
      <image
        href="/images/marketing/illustrations/walkingCompanion.webp"
        width="240"
        height="180"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

/** Original compact scale graphic for the live pricing component. */
export function PricingCalculatorArtwork() {
  const c = tokens.colors;
  const stroke = tokens.geometry.illustrationStrokeWidth;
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
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M46 64a34 34 0 0 1 68 0Z"
        fill={c.butter}
        stroke={c.primary}
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="m80 60 15-16"
        stroke={c.primary}
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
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
/** Topic-specific illustrations; distinct from page heroes and service artwork. */
export function CarePreviewArtwork({
  kind,
}: {
  kind: 'meals' | 'rest' | 'greetings' | 'video' | 'hours' | 'practice';
}) {
  const art = {
    meals: (
      <>
        <path d="M20 29q1-9 8-6 2-7 8-3 5-5 9 2 7-2 8 7" fill="#e9b789" />
        <path d="M17 30h38l-5 12H22Z" fill="#f7bf8d" />
        <path d="M19 35h34m-25 6h16" stroke="#a76148" />
        <path d="M55 17h6m-3-3v6" stroke="#ad7548" />
      </>
    ),
    rest: (
      <>
        <path d="M11 37q0-10 9-11h32q9 1 9 11v5H11Z" fill="#d8c6e8" />
        <path d="M17 36q20-6 38 0v5H17Z" fill="#f3e9fa" />
        <path d="M23 28q1-12 11-13 9 0 13 8l3 5Z" fill="#e6b894" />
        <path d="M33 23q3 2 5 0m5 4 4-1" />
        <path d="M51 12h8l-8 7h8" stroke="#846798" />
      </>
    ),
    greetings: (
      <>
        <path d="M11 36h12l9-7q4-3 7 0l2 2 10-3q6-1 6 3L43 42H25l-7 4" fill="#f7d2ad" />
        <path d="M25 36h15l4-4M11 36l5 11" />
        <path d="M36 23c-15-7-6-17 0-11 6-6 15 4 0 11Z" fill="#eea398" />
        <path d="m56 15 4-3m-2 8h6m-45-3-4-3" stroke="#b26b53" />
      </>
    ),
    video: (
      <>
        <rect x="13" y="15" width="46" height="30" rx="6" fill="#d4ecfa" />
        <path d="M15 21h42M19 38h34" />
        <path d="m32 25 9 5-9 5Z" fill="#eea398" />
        <path d="m49 10 5 5m2-6 5 5" stroke="#b26b53" />
      </>
    ),
    hours: (
      <>
        <path d="M19 40V17h31v23H19Z" fill="#ffecae" />
        <path d="M19 23h31M26 13v7m16-7v7m-16 9h4m-4 6h4" />
        <circle cx="47" cy="36" r="10" fill="#fffaf1" />
        <path d="M47 31v5l4 2" />
      </>
    ),
    practice: (
      <>
        <path d="M17 42v-8q0-7 8-9v-8q-4-6-7 0l-3 12q-2 8 2 13Z" fill="#d89a71" />
        <path d="M24 25q2-10 11-10 8-1 12 6l7 3q4 4-2 8l-8 1v9H17q3-12 7-17Z" fill="#f2c8ad" />
        <circle cx="39" cy="23" r="1.3" fill="currentColor" />
        <path d="M49 27h4m1 10h9m-8 4h7m-6 4h5" />
        <path d="m55 12 4-4m0 9h6" stroke="#b26b53" />
      </>
    ),
  };

  return (
    <svg
      className="care-preview-artwork"
      viewBox="0 0 72 56"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {art[kind]}
    </svg>
  );
}

export function GroomingStudioArtwork() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <image
        href="/images/marketing/illustrations/grooming-studio-watercolor.webp"
        width="400"
        height="260"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

export function PreparationArtwork({ kind }: { kind: number }) {
  const image = ['prepareFood', 'prepareHealth', 'prepareComfort', 'prepareArrival'][kind - 1];
  if (!image) return null;
  return (
    <svg viewBox="0 0 240 180" className="preparation-artwork" aria-hidden="true" focusable="false">
      <image
        href={`/images/marketing/illustrations/${image}.webp`}
        x="20"
        y="0"
        width="200"
        height="180"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

export function CarePrincipleArtwork({ kind }: { kind: number }) {
  const image = ['carePersonal', 'careExpectations', 'careAnswers'][kind - 1];
  if (!image) return null;
  return (
    <svg
      viewBox="0 0 240 200"
      className="care-principle-artwork"
      aria-hidden="true"
      focusable="false"
    >
      <image
        href={`/images/marketing/illustrations/${image}.webp`}
        width="240"
        height="200"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}

/** Small editorial scenes use the same paints and construction as the estimate scale. */
export function PricingNoteArtwork({
  kind,
  percent,
}: {
  kind: 'daily' | 'holiday' | 'booking';
  percent?: number;
}) {
  const c = tokens.colors;
  const stroke = tokens.geometry.illustrationStrokeWidth;
  const paw = (x: number, y: number, color: string, scale = 1) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <ellipse cx="-13" cy="-7" rx="4" ry="5" />
      <ellipse cx="-4" cy="-13" rx="4" ry="5" />
      <ellipse cx="6" cy="-13" rx="4" ry="5" />
      <ellipse cx="15" cy="-6" rx="4" ry="5" />
      <path d="M-12 8Q1-12 14 8q4 10-8 6l-5-2-5 2q-12 4-8-6Z" />
    </g>
  );
  return (
    <svg
      className="pricing-note-artwork"
      data-note={kind}
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="80" cy="106" rx="59" ry="8" fill={kind === 'booking' ? c.mint : c.sky} />
      {kind === 'daily' ? (
        <>
          <rect
            x="20"
            y="88"
            width="120"
            height="15"
            rx="7"
            fill={c.cream}
            stroke={c.primary}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
          />
          {[
            { x: 30, y: 60, color: c.mint },
            { x: 68, y: 43, color: c.sky },
            { x: 106, y: 26, color: c.roseMist },
          ].map((item, index) => (
            <g key={item.x}>
              <rect
                x={item.x}
                y={item.y}
                width="24"
                height={89 - item.y}
                rx="7"
                fill={item.color}
                stroke={c.primary}
                strokeWidth={stroke}
                vectorEffect="non-scaling-stroke"
              />
              {paw(item.x + 12, item.y - 10, index === 1 ? c.primary : c.coral, 0.55)}
            </g>
          ))}
          <circle cx="31" cy="96" r="2" fill={c.primary} />
          <circle cx="129" cy="96" r="2" fill={c.primary} />
        </>
      ) : kind === 'holiday' ? (
        <>
          <rect x="30" y="24" width="100" height="82" rx="12" fill={c.cream} />
          <path d="M42 24h76q12 0 12 12v10H30V36q0-12 12-12Z" fill={c.roseMist} />
          <rect x="52" y="14" width="6" height="22" rx="3" fill={c.primary} />
          <rect x="102" y="14" width="6" height="22" rx="3" fill={c.primary} />
          {[46, 74, 102].map((x) => (
            <g key={x}>
              <rect x={x} y="53" width="12" height="8" rx="3" fill={c.mint} />
              <rect
                x={x}
                y="66"
                width="12"
                height="8"
                rx="3"
                fill={x === 74 ? c.coral : c.lavender}
              />
            </g>
          ))}
          <rect x="55" y="79" width="50" height="20" rx="10" fill={c.butter} />
          {percent === undefined ? (
            paw(80, 89, c.coral, 0.48)
          ) : (
            <text
              x="80"
              y="89"
              dominantBaseline="central"
              textAnchor="middle"
              fill={c.cocoa}
              fontFamily={tokens.fonts.heading}
              fontSize="14"
              fontWeight="700"
            >
              {percent}%
            </text>
          )}
          <rect
            data-calendar-frame
            x="30"
            y="24"
            width="100"
            height="82"
            rx="12"
            fill="none"
            stroke={c.primary}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
          />
        </>
      ) : (
        <>
          <rect
            x="38"
            y="21"
            width="86"
            height="83"
            rx="12"
            fill={c.cream}
            stroke={c.primary}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="66"
            y="12"
            width="30"
            height="18"
            rx="6"
            fill={c.mint}
            stroke={c.primary}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
          />
          <rect x="51" y="41" width="60" height="46" rx="10" fill={c.sky} />
          <path
            d="m64 62 11 10 24-25"
            fill="none"
            stroke={c.primary}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {paw(122, 85, c.coral, 0.75)}
          <path d="m135 13 3 7 8 3-8 3-3 8-3-8-7-3 7-3Z" fill={c.sunshine} />
        </>
      )}
    </svg>
  );
}

export function RefundArtwork({ percent }: { percent: 100 | 50 | 0 }) {
  return (
    <svg
      className="refund-artwork"
      data-refund={percent}
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M32 22h96a10 10 0 0 1 10 10v18a10 10 0 0 0 0 20v18a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10V70a10 10 0 0 0 0-20V32a10 10 0 0 1 10-10Z"
        fill="white"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <path
        d="M38 37h84"
        fill="none"
        stroke="currentColor"
        strokeDasharray="3 5"
        strokeLinecap="round"
        strokeWidth="1.5"
        opacity=".4"
      />
      <rect x="43" y="79" width="74" height="5" rx="2.5" fill="currentColor" opacity=".2" />
      {percent > 0 && (
        <rect x="43" y="79" width={(74 * percent) / 100} height="5" rx="2.5" fill="currentColor" />
      )}
      <text
        x="80"
        y="63"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="currentColor"
        fontFamily={tokens.fonts.heading}
        fontSize="27"
        fontWeight="700"
      >
        {percent}%
      </text>
    </svg>
  );
}

export function PackageArtwork({
  species = 'dog',
  days,
}: {
  species?: 'dog' | 'cat' | 'rabbit';
  days?: number | null;
}) {
  const palette = {
    dog: { paper: '#f7dfce', ink: '#934e37' },
    cat: { paper: '#e1ebdc', ink: '#42725a' },
    rabbit: { paper: '#ede2f6', ink: '#71566e' },
  };
  const { paper, ink } = palette[species];
  return (
    <svg
      className="package-artwork"
      viewBox="0 0 176 112"
      aria-hidden="true"
      fill="none"
      stroke={ink}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="87" cy="96" rx="68" ry="6" fill={paper} opacity=".5" stroke="none" />
      <rect
        x="23"
        y="28"
        width="134"
        height="60"
        rx="12"
        fill={paper}
        transform="rotate(7 90 58)"
      />
      <path
        d="M25 20h126a10 10 0 0 1 10 10v16a8 8 0 1 0 0 16v13a10 10 0 0 1-10 10H25a10 10 0 0 1-10-10V62a8 8 0 1 0 0-16V30a10 10 0 0 1 10-10Z"
        fill="#fffaf2"
      />
      <rect x="29" y="31" width="61" height="43" rx="11" fill={paper} stroke="none" />
      <path d="M100 26v53" strokeDasharray="2 4" opacity=".65" />
      {days ? (
        <text
          x="127"
          y="53"
          fill={ink}
          stroke="none"
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
        >
          {days}
        </text>
      ) : (
        <path d="m116 42 5 5 9-9m-14 17 5 5 9-9m4-9h11m-11 13h11" />
      )}
      <path d="M113 69h32" strokeDasharray="1 4" opacity=".65" />
      {species === 'cat' ? (
        <path d="M43 58V42l9 5h13l10-5v16q-3 8-16 8t-16-8Z" fill="#fffaf2" />
      ) : species === 'rabbit' ? (
        <path
          d="M51 51q-7-14-2-16 5-2 9 13 2-15 7-15 5 2 1 16 9 3 9 9-2 8-16 8t-15-8q-1-5 7-7Z"
          fill="#fffaf2"
        />
      ) : (
        <path
          d="M48 46q11-6 22 0 7-3 8 8 1 7-5 5-3 7-14 7t-14-7q-6 2-5-5 0-11 8-8Z"
          fill="#fffaf2"
        />
      )}
      <path d="M52 56h.8m12 0h.8m-8 5 2 1 2-1" />
      <path d="M6 21h8m-4-4v8m150 66h9m-4.5-4.5v9" opacity=".7" />
    </svg>
  );
}

export function WeightBandArtwork({
  minimum,
  maximum,
  limit,
}: {
  minimum: number;
  maximum: number;
  limit: number;
}) {
  const c = tokens.colors,
    stroke = tokens.geometry.illustrationStrokeWidth;
  const left = 8 + (minimum / Math.max(limit, 1)) * 104,
    right = 8 + (maximum / Math.max(limit, 1)) * 104;
  return (
    <svg className="weight-band-artwork" viewBox="0 0 120 32" aria-hidden="true" focusable="false">
      <path
        d="M8 19h104M8 14v10m52-10v10m52-10v10"
        fill="none"
        stroke={c.border}
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
      />
      <rect x={left} y="14" width={Math.max(0, right - left)} height="10" rx="5" fill={c.primary} />
      <circle cx={left} cy="19" r="3.5" fill={c.primary} />
      <circle cx={right} cy="19" r="3.5" fill={c.primary} />
    </svg>
  );
}

/** Relative pet sizes and coat textures support the exact published category labels. */
export function PriceCategoryArtwork({
  species,
  size = 2,
  coat,
  deep = false,
  prominent = false,
}: {
  species: 'dog' | 'cat' | 'rabbit';
  size?: number;
  coat?: 'short' | 'long' | 'curly' | 'straight';
  deep?: boolean;
  prominent?: boolean;
}) {
  const c = tokens.colors,
    stroke = tokens.geometry.illustrationStrokeWidth;
  const scale = prominent
    ? 0.84 + Math.max(0, Math.min(4, size)) * 0.1
    : 0.58 + Math.max(0, Math.min(4, size)) * 0.09;
  return (
    <svg
      className="price-category-artwork"
      viewBox="0 0 100 76"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="50" cy="67" rx="34" ry="5" fill={c.sky} />
      <g transform={`translate(50 45) scale(${scale})`}>
        <path
          d="M15 8q20-15 14-21-9-4-13 15Z"
          fill={c.furLight}
          stroke="none"
          strokeWidth={stroke}
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="-18"
          y="-7"
          width="36"
          height="25"
          rx="12"
          fill={species === 'cat' ? c.roseMist : c.mint}
          stroke="none"
          strokeWidth={stroke}
          vectorEffect="non-scaling-stroke"
        />
        <rect x="-18" y="10" width="10" height="9" rx="4" fill={c.furLight} />
        <rect x="8" y="10" width="10" height="9" rx="4" fill={c.furLight} />
        {species === 'rabbit' ? (
          <>
            <ellipse cx="-8" cy="-36" rx="6" ry="18" fill={c.furLight} />
            <ellipse cx="8" cy="-36" rx="6" ry="18" fill={c.furLight} />
            <ellipse cx="-8" cy="-37" rx="2" ry="11" fill={c.roseMist} />
            <ellipse cx="8" cy="-37" rx="2" ry="11" fill={c.roseMist} />
            <circle cy="-17" r="17" fill={c.furLight} />
          </>
        ) : species === 'cat' ? (
          <path
            d={
              coat === 'long'
                ? 'M-17-19-20-37-6-28q6-3 12 0l14-9-3 18 6 9-6-1 4 9-9-3q-12 12-24 0l-9 3 4-9-6 1Z'
                : 'M-17-19-20-37-6-28q6-3 12 0l14-9-3 18q7 17-17 20-24-3-17-20Z'
            }
            fill={c.furLight}
            stroke="none"
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
          />
        ) : (
          <>
            <ellipse
              cx="-16"
              cy="-18"
              rx="7"
              ry="14"
              fill={c.furLight}
              stroke="none"
              strokeWidth={stroke}
              vectorEffect="non-scaling-stroke"
            />
            <ellipse
              cx="16"
              cy="-18"
              rx="7"
              ry="14"
              fill={c.furLight}
              stroke="none"
              strokeWidth={stroke}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cy="-17"
              r="17"
              fill={c.furLight}
              stroke="none"
              strokeWidth={stroke}
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
        <circle cx="-6" cy="-20" r="2" fill={c.cocoa} />
        <circle cx="6" cy="-20" r="2" fill={c.cocoa} />
        <ellipse cy="-12" rx="3" ry="2.2" fill={c.cocoa} />
        <path
          d="M-4-7q4 5 8 0"
          fill="none"
          stroke={c.cocoa}
          strokeWidth={stroke}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
        {coat === 'curly' ? (
          <g
            fill="none"
            stroke={c.cocoa}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          >
            <path d="M-10-28q-5-6 0-7t7 3M2-31q2-7 7-3t0 7M-9 1q-5 5 0 7t8-3M6 0q-3 5 2 6" />
          </g>
        ) : coat === 'long' || coat === 'straight' ? (
          <g
            fill="none"
            stroke={c.cocoa}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          >
            <path d="m-9 0-3 7M-1 0l-1 8M7 0l3 7" />
          </g>
        ) : null}
        {species === 'cat' && (
          <path
            d="m-11-10-13-4m13 9-13 1m35-6 13-4m-13 9 13 1"
            stroke={c.cocoa}
            strokeWidth={stroke}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
          />
        )}
      </g>
      {deep && (
        <g fill={c.mint}>
          <circle cx="17" cy="26" r="5" />
          <circle cx="81" cy="18" r="4" />
          <circle cx="84" cy="39" r="3" />
        </g>
      )}
    </svg>
  );
}

export function CareInclusionArtwork({
  kind,
}: {
  kind: 'bath' | 'brush' | 'nails' | 'ears' | 'paws' | 'haircut' | 'dry' | 'deshed' | 'eyes';
}) {
  const c = tokens.colors;
  const backdrop = {
    bath: c.sky,
    brush: c.butter,
    nails: c.mint,
    ears: c.roseMist,
    paws: c.peach,
    haircut: c.lavender,
    dry: c.butter,
    deshed: c.mint,
    eyes: c.sky,
  }[kind];
  return (
    <svg
      className="care-inclusion-artwork"
      data-care-kind={kind}
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="80" cy="106" rx="59" ry="8" fill={c.sky} />
      <rect
        x="20"
        y="88"
        width="120"
        height="15"
        rx="7"
        fill={backdrop}
        stroke={c.primary}
        strokeWidth={tokens.geometry.illustrationStrokeWidth}
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="31" cy="28" r="6" fill={c.mint} />
      <path d="m128 18 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill={c.sunshine} />
      <g transform="translate(127 65) scale(.45)" fill={c.coral}>
        <ellipse cx="-13" cy="-7" rx="4" ry="5" />
        <ellipse cx="-4" cy="-13" rx="4" ry="5" />
        <ellipse cx="6" cy="-13" rx="4" ry="5" />
        <ellipse cx="15" cy="-6" rx="4" ry="5" />
        <path d="M-12 8Q1-12 14 8q4 10-8 6l-5-2-5 2q-12 4-8-6Z" />
      </g>
      <g
        transform="translate(35 8) scale(1.4)"
        fill="none"
        stroke={c.primary}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === 'bath' && (
          <>
            <path d="M12 34h40l-4 14a9 9 0 0 1-9 7H25a9 9 0 0 1-9-7Z" fill={c.cream} />
            <path d="M18 34V20a8 8 0 0 1 16 0v4" />
            <circle cx="41" cy="18" r="4" fill={c.white} />
            <circle cx="49" cy="25" r="2" fill={c.white} />
          </>
        )}
        {kind === 'brush' && (
          <>
            <rect x="25" y="8" width="14" height="28" rx="6" fill={c.coral} />
            <path d="M32 36v19M24 22h-8m8 7h-8m32-7h-8m8 7h-8" />
          </>
        )}
        {kind === 'nails' && (
          <>
            <path d="M17 18c7 0 7 9 15 14 8-5 8-14 15-14M32 32v20M16 18l8 20m24-20-8 20" />
            <circle cx="16" cy="14" r="5" fill={c.coral} />
            <circle cx="48" cy="14" r="5" fill={c.coral} />
          </>
        )}
        {kind === 'ears' && (
          <>
            <path
              d="M13 14q-6 24 13 30V24q-4-9-13-10Zm38 0q6 24-13 30V24q4-9 13-10Z"
              fill={c.peach}
            />
            <path d="M25 46q7 7 14 0" />
          </>
        )}
        {kind === 'paws' && (
          <>
            <path d="M17 43q1-8 7-7l8-7 8 7q6-1 7 7 0 8-8 8H25q-8 0-8-8Z" fill={c.white} />
            <circle cx="19" cy="25" r="4" fill={c.coral} />
            <circle cx="28" cy="18" r="4" fill={c.coral} />
            <circle cx="38" cy="18" r="4" fill={c.coral} />
            <circle cx="47" cy="25" r="4" fill={c.coral} />
          </>
        )}
        {kind === 'haircut' && (
          <>
            <path d="m15 13 34 38m0-38L15 51" />
            <circle cx="15" cy="12" r="6" fill={c.coral} />
            <circle cx="49" cy="12" r="6" fill={c.butter} />
          </>
        )}
        {kind === 'dry' && (
          <>
            <rect x="11" y="20" width="30" height="19" rx="5" fill={c.sky} />
            <path d="M41 25h10v9H41M22 39v13h10V39m17 5q5-3 0-6m-31-4h12" />
          </>
        )}
        {kind === 'deshed' && (
          <>
            <rect x="10" y="9" width="44" height="43" rx="10" fill={c.cream} stroke="none" />
            <path d="M14 19q18-11 36 0M14 30q18-11 36 0M14 41q18-11 36 0M21 12v38m11-38v38m11-38v38" />
          </>
        )}
        {kind === 'eyes' && (
          <>
            <path d="M9 33q23-25 46 0-23 25-46 0Z" fill={c.cream} />
            <circle cx="32" cy="33" r="8" fill={c.coral} />
            <circle cx="32" cy="33" r="2" fill={c.primary} />
          </>
        )}
      </g>
    </svg>
  );
}

export function AddOnArtwork() {
  const c = tokens.colors;
  return (
    <svg className="price-addon-artwork" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="13" fill={c.mint} />
      <path
        d="M16 9v14M9 16h14"
        fill="none"
        stroke={c.primary}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type CoatCueKind =
  | 'short'
  | 'long'
  | 'double'
  | 'straight'
  | 'wavy'
  | 'doodle'
  | 'curly'
  | 'body'
  | 'back'
  | 'belly'
  | 'paws'
  | 'ears'
  | 'tooth'
  | 'flea';
/** Borderless, composable visual cues separate hair texture, layers, and treatment coverage. */
export function CoatCueArtwork({ kind }: { kind: CoatCueKind }) {
  const c = tokens.colors;
  const scope = ['body', 'back', 'belly', 'paws', 'ears'].includes(kind);
  return (
    <svg
      className="coat-cue-artwork"
      data-coat-cue={kind}
      viewBox="0 0 40 32"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'short' ? (
        <g fill={c.cocoa}>
          {[8, 18, 28].map((x) => (
            <path key={x} d={`M${x} 26v-9q2-3 4 0v9Z`} />
          ))}
        </g>
      ) : kind === 'long' ? (
        <g fill={c.cocoa}>
          {[6, 17, 28].map((x) => (
            <path key={x} d={`M${x} 27q-4-12 2-24 3 15 5 21l-3 3-2-4Z`} />
          ))}
        </g>
      ) : kind === 'straight' ? (
        <g fill={c.cocoa}>
          {[8, 18, 28].map((x) => (
            <rect key={x} x={x} y="4" width="4" height="24" rx="2" />
          ))}
        </g>
      ) : kind === 'wavy' ? (
        <g fill={c.cocoa}>
          {[7, 18, 29].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 0)`}
              d="M-2 3C10 9-6 15 6 24l-3 4C-12 17 5 10-5 6Z"
            />
          ))}
        </g>
      ) : kind === 'doodle' ? (
        <>
          <path d="M6 18q-5-13 6-14 5-3 8 1 3-4 8-1 11 1 6 14l-4 8H10Z" fill={c.furShade} />
          <circle cx="13" cy="7" r="5" fill={c.fur} />
          <circle cx="21" cy="5" r="5" fill={c.fur} />
          <circle cx="29" cy="7" r="5" fill={c.fur} />
          <path
            d="M11 18q9-6 18 0v6q-9 9-18 0Z"
            fill={c.cream}
            stroke={c.furShade}
            strokeWidth="1.5"
          />
          <circle cx="16" cy="16" r="1.5" fill={c.cocoa} />
          <circle cx="25" cy="16" r="1.5" fill={c.cocoa} />
          <circle cx="20" cy="21" r="2.5" fill={c.cocoa} />
        </>
      ) : kind === 'curly' ? (
        <g fill="none" stroke={c.cocoa} strokeWidth="3" strokeLinecap="round">
          {[6, 17, 28].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 0)`}
              d="M7 5C-3 2-4 14 4 14c9 0 9 12 1 12-4 0-6-3-5-6"
            />
          ))}
        </g>
      ) : kind === 'double' ? (
        <>
          <path d="M2 13Q5 1 9 9q3-11 7-1 4-10 8 0 4-10 8 1 4-8 6 4v5H2Z" fill={c.furLight} />
          <path d="M2 19q4-7 8 0t8 0 8 0 8 0 4 0v9H2Z" fill={c.mint} />
          <path d="M3 18h34" stroke={c.cocoa} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M9 24h22" stroke={c.cocoa} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : scope ? (
        <>
          <path d="M8 14Q1 6 2 2l4-1q-2 6 5 9Z" fill={kind === 'body' ? c.coral : c.furLight} />
          <rect
            x="7"
            y="12"
            width="20"
            height="13"
            rx="6"
            fill={kind === 'body' ? c.coral : c.furLight}
          />
          {kind === 'back' && <path d="M13 12h8q6 0 6 6H7q0-6 6-6Z" fill={c.coral} />}
          {kind === 'belly' && <path d="M7 20h20q-1 5-6 5h-8q-5 0-6-5Z" fill={c.coral} />}
          <rect
            x="9"
            y="22"
            width="4"
            height="8"
            rx="2"
            fill={kind === 'body' || kind === 'paws' ? c.coral : c.furLight}
          />
          <rect
            x="21"
            y="22"
            width="4"
            height="8"
            rx="2"
            fill={kind === 'body' || kind === 'paws' ? c.coral : c.furLight}
          />
          <path
            d="m25 10-1-8 6 4 6-4-1 8Z"
            fill={kind === 'body' || kind === 'ears' ? c.coral : c.furLight}
          />
          <circle cx="30" cy="12" r="7" fill={kind === 'body' ? c.coral : c.furLight} />
          <circle cx="32" cy="10" r="1" fill={c.cocoa} />
        </>
      ) : kind === 'tooth' ? (
        <path
          d="M12 3q8 4 16 0 11-3 7 10l-6 16q-3 4-5-7t-7 0q-2 11-5 7L6 13Q2 0 12 3Z"
          fill={c.cocoa}
        />
      ) : (
        <>
          <path d="m20 2 14 5v9q-1 10-14 15Q7 26 6 16V7Z" fill={c.mint} />
          <ellipse cx="20" cy="17" rx="6" ry="8" fill={c.cocoa} />
          <path d="m12 10 16 16 2-3-16-16Z" fill={c.coral} />
        </>
      )}
    </svg>
  );
}

/** Original service-specific symbols for rate headings and downloadable Assets. */
export function PricingServiceIcon({ kind }: { kind: string }) {
  const c = tokens.colors;
  const paw =
    'M12 21c-6 0-9-3-7-6l4-5c2-2 4-2 6 0l4 5c2 3-1 6-7 6ZM5 4a2 3 0 1 0 0 6 2 3 0 1 0 0-6ZM11 1a2 3 0 1 0 0 6 2 3 0 1 0 0-6ZM18 3a2 3 0 1 0 0 6 2 3 0 1 0 0-6ZM21 9a1.5 3 0 1 0 0 6 1.5 3 0 1 0 0-6Z';
  return (
    <svg
      className="marketing-detail-icon pricing-service-icon"
      data-service={kind}
      data-icon-style="solid"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill={c.primary}
    >
      {kind === 'boarding' ? (
        <path fillRule="evenodd" d="M2 11 12 2l10 9v2h-2v9H4v-9H2ZM10 15v7h4v-7Z" />
      ) : kind === 'cancellation' ? (
        <path
          fillRule="evenodd"
          d="M7 2h2v3h6V2h2v3h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2ZM5 9v2h14V9Zm5 3.5L8.5 14l2 2-2 2 1.5 1.5 2-2 2 2 1.5-1.5-2-2 2-2-1.5-1.5-2 2Z"
        />
      ) : kind === 'price2.jpg' || kind === 'bath' ? (
        <>
          <rect x="3" y="12" width="18" height="7" rx="3" />
          <rect x="5" y="18" width="3" height="4" rx="1" />
          <rect x="16" y="18" width="3" height="4" rx="1" />
          <path d="M5 12V6a4 4 0 0 1 8 0v2h-3V6a1 1 0 0 0-2 0v6Z" />
          <circle cx="18" cy="6" r="2" />
        </>
      ) : kind === 'price3.jpg' || kind === 'grooming' ? (
        <>
          <path d="m8 7 14 12-2 3L7 10Zm0 10L20 2l2 3L10 19Z" />
          <circle cx="6" cy="6" r="4" />
          <circle cx="6" cy="18" r="4" />
          <circle cx="6" cy="6" r="1.8" fill={c.white} />
          <circle cx="6" cy="18" r="1.8" fill={c.white} />
        </>
      ) : kind === 'price4.jpg' ? (
        <>
          <path d="m3 3 6 3h6l6-3-1 10v2a8 8 0 0 1-16 0v-2Z" />
          <circle cx="9" cy="13" r="1.2" fill={c.white} />
          <circle cx="15" cy="13" r="1.2" fill={c.white} />
          <path d="m10 17 2 2 2-2Z" fill={c.white} />
        </>
      ) : kind === 'package' ? (
        <>
          <rect x="3" y="5" width="18" height="17" rx="3" />
          <rect x="7" y="2" width="3" height="6" rx="1" />
          <rect x="14" y="2" width="3" height="6" rx="1" />
          <path d="M7 11h3v3H7Zm7 0h3v3h-3Zm-7 6h3v3H7Zm7 0h3v3h-3Z" fill={c.white} />
        </>
      ) : kind === 'visit' ? (
        <>
          <path d="M2 11 12 2l10 9v2h-2v9H4v-9H2Z" />
          <path d="M8 15h8v3H8Zm3-3h3v9h-3Z" fill={c.white} />
        </>
      ) : kind === 'walk' ? (
        <DogWalkingMark color={c.primary} />
      ) : kind === 'training' ? (
        <>
          <path d="m1 8 11-6 11 6-11 6Zm4 5 7 4 7-4v6q-7 5-14 0Z" />
          <rect x="21" y="9" width="2" height="10" rx="1" />
        </>
      ) : kind === 'build' ? (
        <path d="M21.2 18.4 13.4 10.6a6 6 0 0 0-7.8-7.8l3.8 3.8-2.8 2.8-3.8-3.8a6 6 0 0 0 7.8 7.8l7.8 7.8a2 2 0 0 0 2.8-2.8Z" />
      ) : kind === 'table-service' ? (
        <path d={paw} />
      ) : kind === 'table-price' ? (
        <>
          <circle cx="12" cy="12" r="10" />
          <path
            d="M16 7h-6a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H8M12 4v17"
            fill="none"
            stroke={c.white}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      ) : kind === 'table-savings' ? (
        <>
          <path d="m5 21-2-2L19 3l2 2Z" />
          <circle cx="7" cy="7" r="4" />
          <circle cx="17" cy="17" r="4" />
          <circle cx="7" cy="7" r="1.5" fill={c.white} />
          <circle cx="17" cy="17" r="1.5" fill={c.white} />
        </>
      ) : (
        <path d="M12 22C-4 12 3 0 12 7c9-7 16 5 0 15Z" />
      )}
    </svg>
  );
}
