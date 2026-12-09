import { useTranslation } from 'react-i18next';

const dogFrames = [
  '/images/marketing/illustrations/shihTzuGroomerOpening.webp',
  '/images/marketing/illustrations/shihTzuGreeting.webp',
  '/images/marketing/illustrations/shihTzuGroomerCombing.webp',
  '/images/marketing/illustrations/shihTzuGroomerReach.webp',
  '/images/marketing/illustrations/shihTzuGroomerFinish.webp',
];
const guestFrames = [
  '/images/marketing/illustrations/heroGroomingPuppyOpening.webp',
  '/images/marketing/illustrations/heroGroomingPuppyWalkA.webp',
  '/images/marketing/illustrations/heroGroomingPuppyWalkB.webp',
  '/images/marketing/illustrations/heroGroomingPuppyWalkA.webp',
  '/images/marketing/illustrations/heroGroomingPuppyWalkB.webp',
  '/images/marketing/illustrations/heroGroomingPuppyFinish.webp',
];

/** Complete poses keep the eyes, fur and sleeves joined through the scroll gesture. */
export function GroomerDogGraphic() {
  return (
    <g className="hero-groomer-dog">
      {dogFrames.map((frame, index) => (
        <image
          key={frame}
          className={`hero-dog-frame hero-dog-frame-${index}`}
          href={frame}
          x="98"
          y="22"
          width="365"
          height="485"
          preserveAspectRatio="xMidYMid meet"
        />
      ))}
    </g>
  );
}

/** The supporting paw rests over the table edge while the groomer stays behind it. */
function GroomerSupportPawGraphic() {
  return (
    <g className="hero-support-paw" clipPath="url(#hero-support-paw-clip)">
      {dogFrames.map((frame, index) => (
        <image
          key={frame}
          className={`hero-support-frame hero-dog-frame-${index}`}
          href={frame}
          x="98"
          y="22"
          width="365"
          height="485"
          preserveAspectRatio="xMidYMid meet"
        />
      ))}
    </g>
  );
}

/** Complete puppy poses keep its face and paws intact as it greets the groomer. */
export function GroomingGuestGraphic() {
  return (
    <g className="hero-grooming-guest">
      {guestFrames.map((frame, index) => (
        <image
          key={`${frame}-${index}`}
          className={`hero-guest-frame hero-guest-frame-${index}`}
          href={frame}
          x="394"
          y="207"
          width="145"
          height="132"
        />
      ))}
    </g>
  );
}

/** The real adjustable grooming table, with independently movable frame, top, arm and loop. */
export function GroomingTableGraphic() {
  return (
    <g className="hero-grooming-table" stroke="#674c3e" strokeLinejoin="round">
      <g className="hero-table-frame">
        <path d="M320 381h25v112h-25zM509 381h25v112h-25z" fill="#d9d2c9" strokeWidth="3" />
        <path
          d="m333 397 188 79m0-79-188 79"
          fill="none"
          stroke="#b7aca0"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path d="m333 397 188 79m0-79-188 79" fill="none" stroke="#674c3e" strokeWidth="2" />
        <path d="M295 498h258v16H295z" fill="#e9dfd4" strokeWidth="3" />
        <path d="M300 514v11m248-11v11" strokeWidth="8" strokeLinecap="round" />
      </g>
      <g className="hero-table-top">
        <path
          d="M244 338q0-8 12-8h314q13 0 13 8v39q0 8-13 8H256q-12 0-12-8Z"
          fill="#4a4643"
          strokeWidth="4"
        />
        <path d="M254 340h319v27H254z" fill="#62605c" stroke="none" />
        <path d="M257 347h313" stroke="#86817b" strokeWidth="2" strokeDasharray="3 6" />
      </g>
      <g className="hero-table-arm">
        <path
          d="M539 331V151q0-17-17-17H391"
          fill="none"
          stroke="#c9c0b4"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M539 331V151q0-17-17-17H391"
          fill="none"
          stroke="#674c3e"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <g className="hero-table-handle">
          <circle cx="539" cy="300" r="7" fill="#5a514a" strokeWidth="2" />
          <circle cx="537" cy="298" r="2" fill="#d4c8ba" stroke="none" />
        </g>
      </g>
      <g className="hero-grooming-loop">
        <path d="M421 137v48" fill="none" stroke="#3e7194" strokeWidth="7" strokeLinecap="round" />
        <path
          d="M421 185c-18 18-15 46 0 52 15-6 18-34 0-52Z"
          fill="none"
          stroke="#3e7194"
          strokeWidth="6"
        />
        <circle cx="421" cy="137" r="5" fill="#ded8d0" strokeWidth="2" />
      </g>
    </g>
  );
}

export default function HomeIllustration() {
  const { t } = useTranslation();
  return (
    <svg viewBox="0 0 600 540" role="img" aria-label={t('illustration')}>
      <defs>
        <clipPath id="hero-support-paw-clip">
          <path d="M330 272H438V333H330Z" />
        </clipPath>
      </defs>
      <GroomerDogGraphic />
      <GroomingTableGraphic />
      <GroomerSupportPawGraphic />
      <GroomingGuestGraphic />
    </svg>
  );
}
