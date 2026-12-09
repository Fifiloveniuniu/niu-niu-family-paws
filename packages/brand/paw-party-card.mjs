// Original composition inspired by the owner's cheerful paw-print reference.
const colors = ['#ffdfd4', '#d4ecfa', '#e6d6f6', '#bfe2cf', '#fff4d6'];
const paw = (x, y, scale, color) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><ellipse cy="15" rx="18" ry="14"/><ellipse cx="-22" cy="-8" rx="7" ry="10"/><ellipse cx="-8" cy="-18" rx="7" ry="10"/><ellipse cx="9" cy="-18" rx="7" ry="10"/><ellipse cx="23" cy="-7" rx="7" ry="10"/></g>`;
export function pawPartyCard(design) {
  const card = design({
    front: '#fff8ef',
    back: '#fff8ef',
    name: [680, 125, 108, 'middle'],
    suffix: [680, 192, 54, 'middle'],
    logo: [25, 18, 290],
    positions: Array.from({ length: 5 }, (_, i) => [350 + i * 126, 248]),
    artwork:
      [paw(950, 40, 0.6, colors[3]), paw(580, 35, 0.35, colors[0])].join('') +
      colors
        .map((color, i) => `<circle cx="${380 + i * 126}" cy="278" r="42" fill="${color}"/>`)
        .join('') +
      colors
        .slice(0, 4)
        .map(
          (color, i) =>
            `<rect x="${30 + i * 250}" y="355" width="240" height="205" rx="24" fill="${color}"/>`,
        )
        .join(''),
    nameInk: '#9d3c36',
    elements: { frontTagline: { visible: false } },
  });
  card.illustrations = [
    { asset: 'brushBuddy', x: 35, y: 355, width: 230, height: 200 },
    { asset: 'sleepySpaniel', x: 285, y: 355, width: 230, height: 200 },
    { asset: 'academyPup', x: 535, y: 355, width: 230, height: 200 },
    { asset: 'careHands', x: 785, y: 355, width: 230, height: 200 },
  ];
  card.backLayout = 'right';
  card.backArtwork = [
    paw(55, 65, 0.8, colors[3]),
    paw(985, 60, 0.7, colors[0]),
    paw(85, 535, 0.7, colors[2]),
    paw(955, 535, 0.5, colors[1]),
  ].join('');
  card.elements.qr = { x: 690, y: 145, size: 310, background: '#fff8ef' };
  return card;
}
