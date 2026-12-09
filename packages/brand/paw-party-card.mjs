// Original composition inspired by the owner's cheerful paw-print reference.
import tokens from './marketing-tokens.json' with { type: 'json' };
const palette = tokens.colors;
const colors = [palette.roseMist, palette.sky, palette.lavender, palette.mint];
const paw = (x, y, scale, color) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><ellipse cy="15" rx="18" ry="14"/><ellipse cx="-22" cy="-8" rx="7" ry="10"/><ellipse cx="-8" cy="-18" rx="7" ry="10"/><ellipse cx="9" cy="-18" rx="7" ry="10"/><ellipse cx="23" cy="-7" rx="7" ry="10"/></g>`;
export function pawPartyCard(design) {
  const card = design({
    front: palette.white,
    back: palette.white,
    name: [710, 179, 108, 'middle'],
    suffix: [710, 246, 54, 'middle'],
    logo: [175, 25, 290],
    positions: [],
    titleOffsetY: { zh: 12, es: -3, tl: -2, vi: 12, ko: -14 },
    artwork:
      [paw(950, 40, 0.6, palette.mint), paw(580, 35, 0.35, palette.roseMist)].join('') +
      colors
        .slice(0, 4)
        .map(
          (color, i) =>
            `<rect x="${30 + i * 250}" y="355" width="240" height="205" rx="24" fill="${color}"/>`,
        )
        .join(''),
    nameInk: palette.roseInk,
    elements: { frontTagline: { visible: false } },
  });
  card.serviceIds = [];
  card.illustrations = [
    { asset: 'sleepySpaniel', x: 35, y: 355, width: 230, height: 200 },
    { asset: 'careHands', x: 285, y: 355, width: 230, height: 200 },
    { asset: 'walkTime', x: 535, y: 355, width: 230, height: 200 },
    { asset: 'brushBuddy', x: 785, y: 355, width: 230, height: 200 },
  ];
  card.backLayout = 'right';
  card.backArtwork = [
    paw(55, 65, 0.8, palette.mint),
    paw(985, 60, 0.7, palette.roseMist),
    paw(85, 535, 0.7, colors[2]),
    paw(955, 535, 0.5, colors[1]),
  ].join('');
  card.elements.qr = { x: 690, y: 145, size: 310, background: palette.white };
  return card;
}
