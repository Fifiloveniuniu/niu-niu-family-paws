// Independent original compositions. These extend, never replace, the first fourteen.
const C = '#4b3028',
  P = '#f2c8ad',
  S = '#ead8bc',
  L = '#fbe9dd',
  W = '#fff8ef',
  G = '#b6814f';
const row = (x, y, step = 94) => Array.from({ length: 5 }, (_, i) => [x + i * step, y]);
const vertical = (x, y, step = 76) => Array.from({ length: 5 }, (_, i) => [x, y + i * step]);
const rect = (x, y, w, h, fill, rx = 14) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path = (d, fill, stroke = 'none', width = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart = (x, y, s = 1, fill = P) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${path('M0 16C-26-9-50 16 0 48C50 16 26-9 0 16Z', fill)}</g>`;
const paw = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${G}"><ellipse cy="15" rx="20" ry="15"/><ellipse cx="-25" cy="-8" rx="8" ry="11" transform="rotate(-22 -25 -8)"/><ellipse cx="-9" cy="-20" rx="8" ry="11"/><ellipse cx="10" cy="-20" rx="8" ry="11"/><ellipse cx="26" cy="-8" rx="8" ry="11" transform="rotate(22 26 -8)"/></g>`;
const image = (asset, x, y, w, h, radius = 24) => ({ asset, x, y, width: w, height: h, radius });
export function expandedCardDesigns(design) {
  const make = (options, art) => ({ ...design(options), ...(art ? { illustration: art } : {}) });
  return {
    cuddle: make(
      {
        name: [76, 177, 126],
        suffix: [84, 246, 52],
        logo: [710, 55, 300],
        positions: row(84, 460),
        artwork: circle(815, 455, 165, L),
      },
      image('carePets', 655, 365, 310, 185),
    ),
    atelier: make({
      name: [525, 164, 118, 'middle'],
      suffix: [525, 229, 50, 'middle'],
      logo: [70, 179, 240],
      positions: vertical(918, 180, 76),
      artwork:
        rect(367, 286, 450, 264, S, 65) +
        path('M475 380L645 465M475 465L645 380', 'none', G, 12) +
        circle(465, 373, 25, W) +
        circle(465, 473, 25, W) +
        rect(710, 335, 30, 150, P, 12) +
        path('M685 350H710M685 375H710M685 400H710M685 425H710M685 450H710', 'none', G, 7),
    }),
    ribbon: make(
      {
        front: W,
        name: [390, 164, 120],
        suffix: [398, 233, 52],
        logo: [60, 64, 260],
        positions: row(520, 450, 94),
        artwork: path('M0 305H1050V360H0Z', P) + heart(870, 85, 1.4),
      },
      image('puppyMail', 76, 330, 340, 220),
    ),
    pebble: make(
      {
        name: [450, 220, 128],
        suffix: [458, 290, 50],
        logo: [68, 80, 330],
        positions: row(458, 385, 108),
        artwork: rect(70, 420, 315, 130, L, 40),
      },
      image('sleepySpaniel', 85, 415, 285, 135),
    ),
    pawpath: make(
      {
        name: [450, 166, 122],
        suffix: [458, 234, 50],
        logo: [65, 62, 260],
        positions: vertical(922, 140, 80),
        artwork: path('M230 580Q500 360 830 475', 'none', P, 28) + paw(280, 520, 0.65),
      },
      image('walkTime', 300, 302, 515, 245),
    ),
    window: make(
      {
        name: [76, 189, 120],
        suffix: [84, 255, 50],
        logo: [80, 310, 205],
        positions: vertical(900, 140, 80),
        artwork: rect(350, 298, 450, 260, L, 44),
      },
      image('catWindow', 404, 272, 338, 280),
    ),
    sunrise: make(
      {
        front: W,
        name: [525, 166, 120, 'middle'],
        suffix: [525, 232, 50, 'middle'],
        logo: [72, 338, 190],
        positions: row(360, 475, 116),
        artwork: circle(900, 78, 40, P) + path('M0 320Q525 200 1050 320V600H0Z', L),
      },
      image('goldenGreeting', 365, 258, 370, 190),
    ),
    scallop: make(
      {
        name: [76, 216, 128],
        suffix: [84, 287, 52],
        logo: [735, 55, 240],
        positions: row(84, 365),
        artwork: path(
          'M660 600V430Q699 370 738 430Q777 370 816 430Q855 370 894 430Q933 370 972 430Q1011 370 1050 430V600Z',
          S,
        ),
      },
      image('bubblePoodle', 710, 412, 250, 150),
    ),
    postage: make(
      {
        name: [453, 184, 124],
        suffix: [461, 255, 52],
        logo: [62, 78, 240],
        positions: row(453, 345, 108),
        artwork:
          rect(44, 44, 962, 512, W) +
          path('M360 72V528', 'none', P, 3) +
          path('M694 70Q800 110 970 70M694 95Q800 135 970 95', 'none', S, 5),
      },
      image('kittenYarn', 65, 355, 245, 182),
    ),
    keepsake: make({
      front: '#ffffff',
      name: [525, 157, 122, 'middle'],
      suffix: [525, 226, 52, 'middle'],
      logo: [419, 258, 212],
      positions: row(267, 500, 114),
      artwork: heart(140, 325, 1.7, P) + heart(910, 325, 1.7, S),
    }),
    brushwork: make(
      {
        name: [76, 190, 124],
        suffix: [84, 260, 52],
        logo: [735, 60, 245],
        positions: row(84, 365, 106),
        artwork: rect(635, 350, 345, 205, L, 44) + circle(650, 86, 24, S),
      },
      image('brushBuddy', 665, 363, 285, 185),
    ),
    bubblebath: make(
      {
        front: W,
        name: [525, 166, 120, 'middle'],
        suffix: [525, 232, 50, 'middle'],
        logo: [72, 320, 220],
        positions: vertical(910, 160, 77),
        artwork:
          circle(490, 370, 145, L) +
          circle(727, 290, 63, P) +
          circle(818, 70, 27, S) +
          circle(68, 100, 21, P),
      },
      image('bathDuo', 325, 260, 485, 280),
    ),
    nightlight: make({
      front: C,
      ink: W,
      serviceInk: S,
      nameInk: P,
      name: [76, 194, 128],
      suffix: [84, 265, 52],
      logo: [745, 70, 235],
      positions: row(84, 457),
      artwork:
        path('M860 365A95 95 0 1 1 770 267A75 75 0 0 0 860 365Z', G) +
        circle(958, 413, 8, S) +
        circle(641, 360, 6, P) +
        circle(965, 70, 6, S),
    }),
    quilt: make(
      {
        front: W,
        name: [380, 180, 124],
        suffix: [388, 248, 50],
        logo: [66, 165, 238],
        positions: row(80, 470, 100),
        artwork: rect(0, 430, 1050, 170, L),
      },
      image('petPicnic', 645, 322, 345, 230),
    ),
    playdate: make(
      {
        name: [76, 190, 124],
        suffix: [84, 258, 52],
        logo: [70, 330, 220],
        positions: row(436, 95, 110),
        artwork: path('M340 600Q410 270 1050 310V600Z', L),
      },
      image('playfulFriends', 360, 303, 620, 240),
    ),
    halo: make({
      name: [525, 180, 132, 'middle'],
      suffix: [525, 253, 52, 'middle'],
      logo: [76, 340, 210],
      positions: row(368, 450, 116),
      artwork: circle(820, 35, 198, S) + circle(820, 35, 152, W) + heart(860, 315, 2.5, L),
    }),
    wavelet: make(
      {
        front: W,
        name: [525, 154, 126, 'middle'],
        suffix: [525, 224, 52, 'middle'],
        logo: [755, 335, 215],
        positions: row(382, 482, 72),
        artwork: path('M0 250Q295 320 600 260T1050 285V340Q700 310 450 355T0 330Z', P),
      },
      image('catHammock', 60, 350, 300, 190),
    ),
    monogram: make({
      front: C,
      ink: W,
      name: [525, 330, 140, 'middle'],
      suffix: [525, 407, 52, 'middle'],
      logo: [441, 40, 168],
      positions: row(292, 476, 102),
      serviceInk: P,
      artwork:
        path('M70 95H335M715 95H980M70 515H215M835 515H980', 'none', G, 4) +
        paw(98, 300, 0.8) +
        paw(950, 300, 0.8),
    }),
    terrace: make(
      {
        name: [400, 160, 122],
        suffix: [408, 229, 50],
        logo: [65, 67, 255],
        positions: row(440, 415, 110),
        artwork: rect(404, 370, 582, 150, L, 24),
      },
      image('academyPup', 88, 380, 222, 140),
    ),
    bowtie: make(
      {
        front: W,
        name: [76, 187, 125],
        suffix: [84, 256, 52],
        logo: [742, 65, 235],
        positions: row(84, 446),
        artwork:
          path(
            'M649 332L710 306Q720 302 730 306L791 332Q800 335 800 344V351Q800 360 790 364L730 382Q720 386 710 382L650 364Q640 360 640 351V344Q640 335 649 332Z',
            P,
          ) + circle(720, 345, 15, G),
      },
      image('mouseCare', 650, 368, 340, 180),
    ),
    pocket: make(
      {
        name: [525, 160, 126, 'middle'],
        suffix: [525, 230, 52, 'middle'],
        logo: [70, 335, 210],
        positions: row(400, 500, 111),
        artwork:
          rect(360, 270, 460, 200, S, 28) +
          path(
            'M400 288H780Q802 288 802 310V430Q802 452 780 452H400Q378 452 378 430V310Q378 288 400 288Z',
            'none',
            G,
            3,
          ),
      },
      image('careHands', 390, 245, 390, 200),
    ),
    gingham: make(
      {
        front: W,
        name: [440, 205, 125],
        suffix: [448, 275, 52],
        logo: [80, 95, 300],
        positions: row(448, 375, 108),
        artwork: rect(85, 423, 290, 125, L, 40),
      },
      image('cozyReading', 100, 403, 260, 145),
    ),
    sketchbook: make({
      front: W,
      name: [160, 238, 132],
      suffix: [168, 308, 52],
      logo: [600, 90, 260],
      positions: row(168, 410),
      artwork:
        path(
          'M680 365Q790 320 890 370M690 394Q800 349 900 399M710 421Q820 376 920 426',
          'none',
          P,
          18,
        ) +
        paw(832, 480, 1.4) +
        heart(617, 392, 0.65, G),
    }),
    sweetheart: make({
      name: [525, 150, 124, 'middle'],
      suffix: [525, 218, 52, 'middle'],
      logo: [424, 265, 202],
      positions: row(281, 497, 106),
      artwork: heart(154, 340, 2.6, L) + heart(895, 270, 3.1, P) + heart(743, 458, 0.65, G),
    }),
    oval: make(
      {
        front: L,
        name: [76, 194, 126],
        suffix: [84, 263, 52],
        logo: [70, 330, 220],
        positions: vertical(921, 140, 81),
        artwork: '<ellipse cx="621" cy="380" rx="218" ry="174" fill="#fff8ef"/>',
      },
      image('tinyTeam', 402, 265, 440, 265),
    ),
    terrazzo: make({
      name: [410, 246, 126],
      suffix: [418, 316, 52],
      logo: [92, 156, 250],
      positions: row(418, 380, 110),
      artwork:
        path('M0 40L127 4Q140 0 146 13L174 62Q180 75 168 83L93 128Q80 135 71 123Z', P) +
        path('M866 600L962 511Q972 500 984 511L1050 570V600Z', S) +
        circle(40, 495, 16, G) +
        rect(680, 40, 48, 19, S, 9) +
        path('M579 551Q570 550 577 542L595 523Q602 516 609 523L627 543Q634 551 624 551Z', P),
    }),
    spotlight: make(
      {
        front: W,
        name: [76, 177, 128],
        suffix: [84, 247, 52],
        logo: [102, 290, 225],
        positions: row(416, 477, 116),
        artwork: rect(575, 54, 405, 360, L, 120),
      },
      image('groomingTools', 585, 88, 385, 290),
    ),
    gallery: make(
      {
        name: [525, 164, 124, 'middle'],
        suffix: [525, 232, 52, 'middle'],
        logo: [74, 322, 220],
        positions: row(365, 486, 117),
        artwork: rect(340, 263, 472, 190, L, 12) + rect(357, 280, 438, 156, W, 6),
      },
      image('pawCelebration', 378, 278, 395, 180),
    ),
    honey: make(
      {
        front: W,
        name: [76, 183, 126],
        suffix: [84, 253, 52],
        logo: [750, 52, 230],
        positions: row(84, 451),
        artwork: path(
          'M658 377L774 318Q790 310 806 318L922 377Q938 385 938 403V497Q938 513 922 518L806 554Q790 560 774 554L658 518Q642 513 642 497V403Q642 385 658 377Z',
          S,
        ),
      },
      image('rabbitCare', 660, 355, 265, 185),
    ),
    companion: make(
      {
        front: W,
        name: [440, 170, 126],
        suffix: [448, 240, 52],
        logo: [70, 149, 300],
        positions: row(448, 490, 108),
        artwork: rect(440, 300, 535, 165, P, 44),
      },
      image('quietFriends', 460, 305, 495, 150, 20),
    ),
    groomer: make(
      {
        front: L,
        name: [76, 172, 124],
        suffix: [84, 241, 52],
        logo: [70, 320, 220],
        positions: vertical(925, 125, 80),
        artwork: rect(365, 40, 490, 520, W, 180),
      },
      image('gentleGrooming', 385, 90, 450, 450),
    ),
    feline: make(
      {
        front: W,
        name: [525, 151, 124, 'middle'],
        suffix: [525, 220, 52, 'middle'],
        logo: [70, 194, 210],
        positions: row(365, 493, 117),
        artwork: rect(335, 275, 655, 205, L, 38),
      },
      image('threeCats', 360, 290, 620, 180),
    ),
    comfort: make({
      name: [430, 210, 122],
      suffix: [438, 280, 50],
      logo: [65, 60, 260],
      positions: row(438, 375, 107),
      artwork:
        path('M438 326H954', 'none', G, 3) +
        rect(85, 410, 270, 115, P, 52) +
        path('M105 450Q220 390 335 450M115 485Q220 455 325 485', 'none', G, 5) +
        heart(220, 375, 0.7),
    }),
    carousel: make({
      front: W,
      name: [525, 175, 130, 'middle'],
      suffix: [525, 247, 52, 'middle'],
      logo: [422, 258, 206],
      positions: [
        [110, 420],
        [276, 480],
        [494, 500],
        [710, 480],
        [876, 420],
      ],
      artwork:
        path('M72 345Q525 610 978 345', 'none', P, 28) +
        circle(140, 105, 23, S) +
        circle(918, 100, 13, G),
    }),
    folded: make({
      front: W,
      name: [155, 215, 126],
      suffix: [163, 285, 52],
      logo: [620, 85, 260],
      positions: row(163, 375, 102),
      artwork:
        rect(735, 380, 245, 165, L, 16) +
        path('M747 393Q858 480 968 393', 'none', G, 3) +
        path(
          'M826 433Q800 450 802 420Q805 398 827 414M888 433Q914 450 912 420Q909 398 887 414',
          P,
          G,
          3,
        ) +
        circle(857, 437, 33, W) +
        circle(845, 432, 3, C) +
        circle(869, 432, 3, C) +
        path('M852 446Q857 452 862 446M857 450V456', 'none', C, 3) +
        paw(857, 505, 0.45),
    }),
    cloudnine: make({
      front: W,
      name: [525, 165, 124, 'middle'],
      suffix: [525, 235, 52, 'middle'],
      logo: [70, 194, 210],
      positions: row(370, 490, 116),
      artwork:
        circle(535, 344, 91, L) +
        circle(669, 320, 112, L) +
        circle(805, 354, 88, L) +
        rect(470, 350, 397, 102, L, 35) +
        path(
          'M550 361Q535 315 560 290L580 320Q615 305 650 320L674 290Q695 320 680 361Q654 400 615 392Q576 401 550 361Z',
          W,
          G,
          4,
        ) +
        path(
          'M580 349Q588 358 596 349M634 349Q642 358 650 349M609 365Q615 373 621 365',
          'none',
          G,
          4,
        ),
    }),
  };
}
