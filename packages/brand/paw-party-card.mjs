// Original composition inspired by the owner's cheerful paw-print reference.
import tokens from './marketing-tokens.json' with { type: 'json' };
const palette = tokens.colors;
const tiles = [
  {
    asset: 'pet_boarding_09',
    service: 'boarding',
    photo: { width: 1280, height: 1436, top: 230 },
    background: palette.roseMist,
    captionInk: palette.error,
  },
  {
    asset: 'dog1',
    service: 'drop-in',
    photo: { width: 1009, height: 1567, top: 100 },
    background: palette.sky,
    captionInk: palette.blueInk,
  },
  {
    asset: 'walking_05',
    service: 'walking',
    photo: { width: 1200, height: 1600, top: 380, left: 190, zoom: 1.45 },
    background: palette.lavender,
    captionInk: '#5b4068',
  },
  {
    asset: 'dog3',
    service: 'grooming',
    photo: { width: 960, height: 1280, top: 95 },
    background: palette.mint,
    captionInk: palette.primaryHover,
  },
];
const paw = (x, y, scale, color) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><ellipse cy="15" rx="18" ry="14"/><ellipse cx="-22" cy="-8" rx="7" ry="10"/><ellipse cx="-8" cy="-18" rx="7" ry="10"/><ellipse cx="9" cy="-18" rx="7" ry="10"/><ellipse cx="23" cy="-7" rx="7" ry="10"/></g>`;
export function pawPartyCard(design) {
  const card = design({
    front: palette.white,
    back: palette.white,
    name: [710, 179, 108, 'middle'],
    suffix: [710, 246, 54, 'middle'],
    logo: [232, 54, 232],
    positions: [],
    titleOffsetY: { zh: 12, es: -3, tl: -2, vi: 12, ko: -14 },
    artwork:
      [paw(950, 40, 0.6, palette.mint), paw(580, 35, 0.35, palette.roseMist)].join('') +
      tiles
        .map(
          ({ background }, i) =>
            `<rect x="${30 + i * 250}" y="310" width="240" height="250" rx="24" fill="${background}"/>`,
        )
        .join(''),
    nameInk: palette.roseInk,
    elements: { frontTagline: { visible: false } },
  });
  card.serviceIds = [];
  card.illustrations = tiles.map((art, index) => ({
    ...art,
    x: 39 + index * 250,
    y: 319,
    width: 222,
    height: 164,
    radius: 14,
    captionY: 529,
  }));
  card.backLayout = 'right';
  card.backArtwork = [
    paw(55, 65, 0.8, palette.mint),
    paw(985, 60, 0.7, palette.roseMist),
    paw(85, 535, 0.7, palette.lavender),
    paw(955, 535, 0.5, palette.sky),
  ].join('');
  card.elements.qr = { x: 690, y: 145, size: 310, background: palette.white };
  return card;
}
