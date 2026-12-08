import { backArtwork, backIllustrations } from './back-artwork.mjs';
import { backRowBounds } from './back-row-bounds.mjs';
// Contact compositions coordinate with their front; QR surfaces remain uninterrupted.
const layouts = {
  classic: 'right',
  soft: 'left',
  minimal: 'letterhead',
  illustrated: 'sideTitle',
  artist: 'left',
  portrait: 'portraitLabel',
  pop: 'center',
  journey: 'sideTitle',
  tangerine: 'letterhead',
  mosaic: 'left',
  abstract: 'portraitLabel',
  confetti: 'center',
  rosette: 'right',
  modern: 'sideTitle',
  cuddle: 'portraitLabel',
  atelier: 'left',
  ribbon: 'letterhead',
  pebble: 'center',
  pawpath: 'sideTitle',
  window: 'right',
  sunrise: 'portraitLabel',
  scallop: 'left',
  postage: 'sideTitle',
  keepsake: 'center',
  brushwork: 'letterhead',
  bubblebath: 'left',
  nightlight: 'portraitLabel',
  quilt: 'right',
  playdate: 'center',
  halo: 'letterhead',
  wavelet: 'left',
  monogram: 'center',
  terrace: 'sideTitle',
  bowtie: 'portraitLabel',
  pocket: 'left',
  gingham: 'letterhead',
  sketchbook: 'right',
  sweetheart: 'portraitLabel',
  oval: 'center',
  terrazzo: 'left',
  spotlight: 'sideTitle',
  gallery: 'letterhead',
  honey: 'right',
  companion: 'portraitLabel',
  groomer: 'sideTitle',
  feline: 'center',
  comfort: 'left',
  carousel: 'portraitLabel',
  folded: 'letterhead',
  cloudnine: 'sideTitle',
};
const positions = {
  classic: [678, 188, 320],
  soft: [62, 190, 320],
  minimal: [700, 252, 290],
  illustrated: [64, 216, 300],
  artist: [78, 194, 310],
  portrait: [247, 97, 306],
  pop: [520, 145, 320],
  journey: [70, 228, 294],
  tangerine: [688, 240, 300],
  mosaic: [64, 180, 326],
  abstract: [242, 103, 294],
  confetti: [370, 150, 310],
  rosette: [680, 192, 310],
  modern: [64, 218, 300],
  cuddle: [80, 154, 292],
  atelier: [76, 195, 310],
  ribbon: [694, 256, 280],
  pebble: [517, 147, 320],
  pawpath: [65, 224, 300],
  window: [674, 192, 320],
  sunrise: [82, 153, 296],
  scallop: [66, 188, 320],
  postage: [64, 212, 310],
  keepsake: [365, 143, 320],
  brushwork: [704, 263, 275],
  bubblebath: [74, 192, 310],
  nightlight: [75, 150, 300],
  quilt: [672, 196, 320],
  playdate: [210, 144, 320],
  halo: [706, 260, 280],
  wavelet: [76, 200, 310],
  monogram: [497, 140, 326],
  terrace: [64, 220, 300],
  bowtie: [80, 155, 295],
  pocket: [64, 180, 326],
  gingham: [710, 265, 270],
  sketchbook: [680, 191, 310],
  sweetheart: [260, 100, 300],
  oval: [512, 142, 324],
  terrazzo: [76, 194, 310],
  spotlight: [65, 220, 300],
  gallery: [702, 252, 286],
  honey: [684, 196, 310],
  companion: [80, 150, 300],
  groomer: [68, 220, 296],
  feline: [210, 145, 320],
  comfort: [72, 196, 312],
  carousel: [260, 104, 292],
  folded: [704, 264, 274],
  cloudnine: [64, 220, 300],
};
export function coordinateCardBacks(designs) {
  for (const [id, design] of Object.entries(designs)) {
    design.backLayout = layouts[id];
    design.backContactOffsetY = id === 'folded' ? -83 : 0;
    design.backArtwork = backArtwork[id];
    design.backIllustration = backIllustrations[id];
    let [x, y, size] = positions[id];
    // Balance the QR with the two contact rows now that reverse titles are gone.
    if (['right', 'left', 'sideTitle', 'letterhead'].includes(design.backLayout)) {
      y = 300 - size / 2;
      if (design.backLayout === 'sideTitle') x = 220 - size / 2;
    } else if (design.backLayout === 'center') {
      y = 260 - size / 2;
    } else if (design.backLayout === 'portraitLabel') {
      y = 250 - size / 2;
    }
    const rowBounds = backRowBounds[id];
    if (rowBounds) {
      // Center the scannable QR area together with the actual artwork silhouette.
      const left = Math.min(x, rowBounds.x);
      const right = Math.max(x + size, rowBounds.x + rowBounds.width);
      const offset = 525 - (left + right) / 2;
      x += offset;
      if (design.backIllustration)
        design.backIllustration = {
          ...design.backIllustration,
          x: design.backIllustration.x + offset,
        };
      else if (design.backArtwork)
        design.backArtwork = `<g transform="translate(${offset} 0)">${design.backArtwork}</g>`;
      design.backRowAlignment = { ...rowBounds, x: rowBounds.x + offset };
    }
    design.elements.qr = {
      ...design.elements.qr,
      x,
      y,
      size,
      background: design.palette.back,
    };
  }
}
