import tokens from '../../../packages/brand/marketing-tokens.json';

/** Original decorative vector artwork, shared by the public garden scenes. */
export function GardenBranch({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      className="garden-branch"
      viewBox="0 0 220 400"
      aria-hidden="true"
      focusable="false"
      style={mirrored ? { scale: '-1 1' } : undefined}
    >
      <path
        className="garden-stem"
        d="M94 391Q171 214 77 21"
        fill="none"
        stroke={tokens.colors.primary}
        strokeWidth="3"
      />
      <g className="garden-leaves" fill={tokens.colors.leaf}>
        <path d="M108 326Q9 322 28 245q79 12 80 81" />
        <path d="M124 275q87-3 75-81-72 12-75 81" />
        <path d="M126 218Q44 201 54 138q70 18 72 80" />
        <path d="M119 165q74-13 60-75-61 13-60 75" />
        <path d="M99 101Q33 80 49 27q56 17 50 74" />
      </g>
      <g
        className="garden-veins"
        fill="none"
        stroke={tokens.colors.primary}
        strokeWidth="1"
        opacity=".6"
      >
        <path d="m106 321-52-49m72-3 50-50m-51-7-46-48m40-6 39-44M99 95 65 49" />
      </g>
    </svg>
  );
}

/** A paw print carries the scroll journey through the public story. */
export function GardenBlossom() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" focusable="false">
      <g fill={tokens.colors.terracotta}>
        <ellipse cx="35" cy="53" rx="14" ry="21" transform="rotate(-24 35 53)" />
        <ellipse cx="66" cy="34" rx="14" ry="22" transform="rotate(-7 66 34)" />
        <ellipse cx="98" cy="36" rx="14" ry="22" transform="rotate(10 98 36)" />
        <ellipse cx="126" cy="59" rx="13" ry="20" transform="rotate(25 126 59)" />
      </g>
      <path
        d="M80 71c-16-1-24 17-37 27-10 8-13 22-5 31 8 9 21 6 31 2 7-3 14-4 21-1 11 4 24 6 31-4 7-10 2-22-8-29-13-9-19-25-33-26Z"
        fill={tokens.colors.primary}
      />
      <path
        d="M57 111q21-17 46 0"
        fill="none"
        stroke={tokens.colors.white}
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".45"
      />
    </svg>
  );
}

export function GardenFlower() {
  return (
    <svg
      className="question-whole-flower"
      viewBox="0 -15 240 320"
      aria-hidden="true"
      focusable="false"
    >
      <svg
        className="question-flower-dock"
        x="40"
        y="60"
        width="160"
        height="160"
        viewBox="0 0 160 160"
      >
        <GardenBlossom />
      </svg>
    </svg>
  );
}

export function GardenArch() {
  return (
    <svg className="garden-arch" viewBox="0 0 600 650" aria-hidden="true" focusable="false">
      <path d="M48 612V286a252 252 0 0 1 504 0v326Z" fill={tokens.colors.butterLight} />
      <path
        d="M72 586V288a228 228 0 0 1 456 0v298Z"
        fill="none"
        stroke={tokens.colors.primary}
        opacity=".12"
      />
      <circle className="garden-sun" cx="430" cy="166" r="46" fill={tokens.colors.peach} />
      <path
        className="garden-hill-back"
        d="M48 471q160-135 296-27t208-25v193H48Z"
        fill={tokens.colors.white}
      />
      <path
        className="garden-hill-front"
        d="M48 558q125-95 249-26t255-24v104H48Z"
        fill={tokens.colors.apricot}
      />
      <path d="M48 612h504" stroke={tokens.colors.primary} strokeWidth="1" opacity=".2" />
      <g fill={tokens.colors.white} opacity=".9">
        <path d="m180 116 4 10 11 4-11 4-4 10-4-10-11-4 11-4z" />
        <path d="m370 275 3 7 8 3-8 3-3 8-3-8-8-3 8-3z" />
      </g>
    </svg>
  );
}

/** Shared trail, also exported as an editable marketing asset. */
export function GardenTrail() {
  return (
    <svg className="world-trail" viewBox="0 0 600 540" aria-hidden="true">
      <path
        pathLength="1"
        d="M60 170C110 20 440 20 520 180S570 470 430 470"
        fill="none"
        stroke="#b6814f"
        strokeWidth="2"
      />
    </svg>
  );
}
