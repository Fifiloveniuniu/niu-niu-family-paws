import { pawPartyCard } from './paw-party-card.mjs';
import { coordinateCardBacks } from './card-backs.mjs';
import { expandedCardDesigns } from './expanded-card-designs.mjs';
// Original SVG compositions. Reference research lives in docs/business-card.md.
// Existing IDs are stable so saved rankings/deletions survive catalogue additions.
const cocoa = '#4b3028';
const cream = '#fff8ef';
const peach = '#f2c8ad';
const sand = '#ead8bc';
const row = (x, y, step = 96) => Array.from({ length: 5 }, (_, index) => [x + index * step, y]);
function design({
  front = '#ffffff',
  back = cream,
  ink = cocoa,
  name,
  suffix,
  logo,
  positions,
  artwork = '',
  backLayout = 'right',
  nameInk = ink,
  serviceInk = ink,
  elements = {},
  titleOffsetY = {},
}) {
  return {
    palette: { front, back, frontInk: ink, backInk: cocoa, accent: peach },
    elements: {
      logo: { x: logo[0], y: logo[1], size: logo[2], borderColor: cocoa },
      frontName: {
        x: name[0],
        y: name[1],
        fontSize: name[2],
        align: name[3] ?? 'start',
        fontFamily: 'CardCute',
        fontWeight: 650,
        fill: nameInk,
      },
      frontSuffix: {
        x: suffix[0],
        y: suffix[1],
        fontSize: suffix[2],
        align: suffix[3] ?? 'start',
        fontWeight: 600,
        letterSpacing: 1,
      },
      frontAccent: { visible: false },
      services: { visible: false, fill: serviceInk },
      ...elements,
    },
    positions,
    artwork,
    backLayout,
    titleOffsetY,
  };
}
const sweep = '<path d="M0 0H175C410 0 526 95 526 270S472 515 612 600H0Z" fill="#fbe9dd"/>';
const playground =
  '<path d="M525 185C570 164 616 187 628 221C675 205 715 244 701 284C745 312 738 365 703 390C716 436 670 473 628 458C594 500 539 497 514 471C473 498 424 478 416 439C368 436 345 390 365 353C333 315 355 266 395 259C390 214 433 184 472 203C484 187 504 180 525 185Z" fill="#fbe9dd"/><g fill="none" stroke="#b6814f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M298 229V253M286 241H310M746 418V438M736 428H756"/><path d="M744 200C730 186 715 205 744 223C773 205 758 186 744 200Z"/></g>';
const mosaic = ['#f2c8ad', '#fbe9dd', '#ead8bc', '#f2c8ad', '#fbe9dd']
  .map(
    (fill, index) =>
      `<rect x="${86 + index * 182}" y="399" width="142" height="118" rx="${index % 2 ? 20 : 59}" fill="${fill}"/>`,
  )
  .join('');
const rosette =
  '<circle cx="837" cy="302" r="242" fill="#fbe9dd"/>' +
  [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
    .map(
      (angle) =>
        `<g transform="rotate(${angle} 837 302)"><path d="M797 104Q837 44 877 104" fill="none" stroke="#b6814f" stroke-width="8" stroke-linecap="round"/><circle cx="837" cy="86" r="8" fill="#98513e"/></g>`,
    )
    .join('') +
  '<circle cx="837" cy="302" r="170" fill="#fff8ef"/>';
export const cardDesigns = {
  classic: design({
    back: '#ffffff',
    name: [574, 243, 120],
    suffix: [582, 309, 52],
    logo: [70, 95, 390],
    positions: row(580, 390, 76),
    artwork: sweep,
  }),
  soft: design({
    back: cream,
    ink: '#98513e',
    name: [525, 136, 96, 'middle'],
    suffix: [525, 190, 48, 'middle'],
    logo: [375, 190, 300],
    positions: [
      [132, 256],
      [855, 256],
      [218, 440],
      [770, 440],
      [495, 500],
    ],
    artwork: playground,
    backLayout: 'left',
    serviceInk: cocoa,
  }),
  minimal: design({
    front: cocoa,
    name: [76, 300, 154],
    suffix: [84, 374, 60],
    logo: [670, 134, 300],
    positions: row(84, 466, 110),
    ink: cream,
    nameInk: '#f0d1a4',
    serviceInk: '#f0d1a4',
    elements: { backName: { fontFamily: 'CardSerif' } },
    artwork: '<path d="M690 445Q820 484 950 445" fill="none" stroke="#b6814f" stroke-width="3"/>',
  }),
  illustrated: design({
    back: '#f5ecdf',
    name: [76, 224, 120],
    suffix: [84, 294, 52],
    logo: [662, 140, 300],
    positions: row(84, 400, 90),
    artwork:
      '<path d="M666 72H958Q982 72 982 96V528L812 480L642 528V96Q642 72 666 72Z" fill="#ead8bc"/>',
    backLayout: 'center',
  }),
  artist: design({
    back: '#ffffff',
    name: [76, 198, 120],
    suffix: [84, 268, 52],
    logo: [680, 160, 285],
    positions: row(84, 430, 96),
    backLayout: 'left',
    artwork:
      '<path d="M632 0H1050V600H632Z" fill="#fbe9dd"/><path d="M725 0C660 105 750 150 688 215M1050 430C962 459 1012 560 923 600" fill="none" stroke="#f2c8ad" stroke-width="32" stroke-linecap="round"/><g fill="none" stroke="#4b3028" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M704 480H810L798 517Q757 538 716 517Z" fill="#f2c8ad"/><path d="M712 482Q756 465 802 482"/><path d="M734 452Q723 441 734 430M759 452Q748 441 759 430"/><g transform="translate(865 470) rotate(-18 40 20)"><rect width="67" height="34" rx="12" fill="#fff8ef"/><path d="M67 487H103" transform="translate(0 -470)" stroke-width="12"/><path d="M12 2V-9M27 2V-9M42 2V-9M57 2V-9"/></g></g>',
  }),
  portrait: design({
    name: [580, 249, 116],
    suffix: [588, 317, 50],
    logo: [100, 80, 410],
    positions: [
      [590, 400],
      [710, 400],
      [830, 400],
      [650, 495],
      [770, 495],
    ],
    artwork: '<path d="M0 0H92V600H0Z" fill="#ead8bc"/>',
  }),
  pop: design({
    front: cream,
    back: '#ffffff',
    name: [525, 365, 130, 'middle'],
    suffix: [525, 432, 52, 'middle'],
    logo: [425, 25, 200],
    positions: row(299, 500, 98),
    backLayout: 'left',
  }),
  journey: design({
    back: '#f5ecdf',
    name: [76, 210, 120],
    suffix: [84, 280, 52],
    logo: [673, 150, 300],
    positions: row(84, 425, 110),
    artwork: '<rect x="648" y="76" width="350" height="448" rx="44" fill="#ead8bc"/>',
    backLayout: 'center',
  }),
  tangerine: design({
    front: '#9c4c36',
    back: '#fff8ef',
    ink: cream,
    name: [500, 247, 126],
    suffix: [508, 318, 50],
    logo: [76, 124, 310],
    positions: row(502, 414, 80),
    artwork:
      '<path d="M0 65C215 30 421 99 440 298S280 567 0 528" fill="none" stroke="#b86549" stroke-width="44"/>',
  }),
  mosaic: design({
    back: cream,
    name: [165, 207, 120],
    suffix: [173, 276, 52],
    logo: [570, 80, 250],
    positions: row(126, 428, 182),
    artwork: mosaic,
    backLayout: 'left',
  }),
  abstract: design({
    name: [180, 245, 120],
    suffix: [188, 315, 52],
    logo: [620, 150, 290],
    positions: row(188, 390, 82),
    artwork:
      '<path d="M-15 107C64 53 112 84 116 0M942 600C914 551 975 516 1050 548" fill="none" stroke="#f2c8ad" stroke-width="40"/><path d="M877 0Q914 100 1005 59L1050 0Z" fill="#ead8bc"/><path d="M35 561L80 533L125 560L170 533" fill="none" stroke="#b6814f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  }),
  confetti: design({
    back: '#ffffff',
    name: [525, 176, 120, 'middle'],
    suffix: [525, 242, 52, 'middle'],
    logo: [65, 278, 250],
    positions: row(426, 400, 110),
    artwork:
      '<path d="M0 290C220 237 433 322 642 274S917 281 1050 260V600H0Z" fill="#fbe9dd"/><g fill="#b6814f"><circle cx="80" cy="110" r="12"/><circle cx="971" cy="154" r="9"/></g><path d="M125 67L152 98M918 75L941 48" stroke="#f2c8ad" stroke-width="12" stroke-linecap="round"/>',
    backLayout: 'left',
  }),
  rosette: design({
    back: '#f5ecdf',
    name: [76, 243, 120],
    suffix: [84, 313, 52],
    logo: [695, 187, 223],
    positions: row(84, 424, 96),
    artwork: '<g transform="translate(120 50) scale(.82)">' + rosette + '</g>',
  }),
  modern: design({
    front: cocoa,
    back: '#ffffff',
    ink: cream,
    name: [150, 226, 130],
    suffix: [158, 300, 54],
    logo: [625, 130, 290],
    positions: row(158, 385, 90),
    nameInk: '#f0d1a4',
    serviceInk: '#f0d1a4',
    artwork:
      '<g fill="none" stroke="#b6814f" stroke-width="3"><path d="M630 45H948Q1005 45 1005 103V495Q1005 548 948 548H630"/><path d="M70 554H510"/></g><g fill="#f2c8ad"><circle cx="630" cy="45" r="8"/><circle cx="510" cy="554" r="8"/></g>',
    backLayout: 'center',
  }),
};
Object.assign(cardDesigns, expandedCardDesigns(design));
coordinateCardBacks(cardDesigns);
cardDesigns.pawparty = pawPartyCard(design);
export const cardStyles = Object.keys(cardDesigns);
