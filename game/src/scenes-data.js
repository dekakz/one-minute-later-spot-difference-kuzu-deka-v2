// The 24 scenes of ONE MINUTE LATER, in 5 chapters. Every scene is painted
// procedurally from its seed and palette; the right panel is the same place
// one minute later, with `differences` small things changed.
// Difference counts rise 7 -> 14 and total 258 across the campaign.

export const CHAPTERS = [
  { name: 'Chapter 1 · Morning Market', blurb: 'Bread, flowers and first light' },
  { name: 'Chapter 2 · Harbour & Hills', blurb: 'Boats, ropes and gull weather' },
  { name: 'Chapter 3 · The Old Town', blurb: 'Clocks, libraries and crooked roofs' },
  { name: 'Chapter 4 · The Night Fair', blurb: 'Lanterns, rides and fried sugar' },
  { name: 'Chapter 5 · Far Places', blurb: 'Snow, sand and the last lighthouse' },
];

function scene(name, chapter, differences, landmark, weather, signs, palette) {
  return { name, chapter, differences, landmark, weather, signs, palette, seed: 1000 + name.length * 131 + differences * 17 };
}

const P = (skyTop, skyBot, far, mid, ground, path, roof, accent, accent2) =>
  ({ skyTop, skyBot, far, mid, ground, path, roof, accent, accent2 });

export const SCENES = [
  // Chapter 1 — Morning Market (41 differences)
  scene('Sunrise Bakery Lane', 0, 7, 'tower', 'petals', ['BAKERY', 'OVEN', 'FRESH', 'TEA'], P('#f7c873', '#fdeec9', '#c98a5e', '#a9714b', '#8a6a4a', '#d9b98a', '#8c4a32', '#c0392b', '#2e7d6b')),
  scene('Flower Sellers Row', 0, 8, 'arch', 'petals', ['ROSES', 'TULIPS', 'SEEDS', 'HONEY'], P('#aee3f5', '#fdf6d8', '#7fb069', '#5d8a4a', '#7a9a52', '#e6d7a8', '#b5522f', '#e84393', '#f39c12')),
  scene('The Cheese Arcade', 0, 8, 'dome', 'none', ['CHEESE', 'MILK', 'WHEELS', 'OLD'], P('#f9d976', '#fff3d6', '#b08968', '#8c6a4a', '#9a7b55', '#e8d3ac', '#7f4f24', '#e67e22', '#7d3c98')),
  scene('Herb Garden Gate', 0, 9, 'greenhouse', 'leaves', ['HERBS', 'MINT', 'SAGE', 'POTS'], P('#b8e6c9', '#f4ffe8', '#5da271', '#3f7d53', '#5c8a4d', '#dcc9a0', '#386641', '#f2c14e', '#bc4749')),
  scene('Clockmaker Square', 0, 9, 'clocktower', 'none', ['CLOCKS', 'REPAIR', 'BELLS', 'TIME'], P('#ffd9a0', '#fff0db', '#a26769', '#7d4e57', '#8a6d5c', '#e3cba8', '#5e503f', '#d4a017', '#31572c')),
  // Chapter 2 — Harbour & Hills (50 differences)
  scene('Fishing Harbour Dawn', 1, 9, 'lighthouse', 'gulls', ['FISH', 'NETS', 'BOATS', 'SALT'], P('#8ecae6', '#eaf6fb', '#5e8ca8', '#3d6b84', '#4a7a8c', '#cbb98f', '#9d4e2e', '#e63946', '#ffb703')),
  scene('The Rope Walk', 1, 10, 'crane', 'gulls', ['ROPE', 'TAR', 'SAILS', 'KNOTS'], P('#a8dadc', '#f1faee', '#6a9a8b', '#48705f', '#6b8a72', '#d8c9a3', '#6d4c41', '#e76f51', '#264653')),
  scene('Hilltop Observatory', 1, 10, 'observatory', 'stars', ['STARS', 'LENS', 'MAPS', 'NIGHT'], P('#2b2d5c', '#7a6aa8', '#3d3a6e', '#2e2a52', '#3a3660', '#8a7fae', '#1f1d3d', '#ffd166', '#06d6a0')),
  scene('Vineyard Terraces', 1, 10, 'windmill', 'leaves', ['GRAPES', 'WINE', 'CELLAR', 'SUN'], P('#f4a261', '#fdeeda', '#a9714b', '#7f5539', '#6a994e', '#e9d8a6', '#9d0208', '#370617', '#ee9b00')),
  scene('The Ferry Landing', 1, 11, 'ferry', 'gulls', ['FERRY', 'TICKETS', 'PIER 9', 'TEA'], P('#90e0ef', '#e0fbfc', '#5e8ca8', '#40708c', '#5b8a72', '#d6ccc2', '#b5651d', '#ef476f', '#118ab2')),
  // Chapter 3 — The Old Town (55 differences)
  scene('Lantern Library Steps', 2, 10, 'library', 'leaves', ['BOOKS', 'READ', 'QUIET', 'MAPS'], P('#cdb4db', '#fdf0d5', '#8a7a9e', '#66587a', '#77688c', '#e6d7bd', '#4a3f5c', '#ffb703', '#2a9d8f')),
  scene('Toy Maker Alley', 2, 11, 'tower', 'petals', ['TOYS', 'KITES', 'DRUMS', 'PAINT'], P('#ffc8dd', '#fff0f3', '#b5838d', '#8a5a68', '#9a7a6a', '#f2dcbb', '#6d3b47', '#ff70a6', '#ffd670')),
  scene('The Umbrella Court', 2, 11, 'dome', 'rain', ['UMBRELLA', 'COATS', 'BOOTS', 'RAIN'], P('#8d99ae', '#edf2f4', '#5c677d', '#434f63', '#5a6a72', '#c9c2b4', '#33415c', '#ef233c', '#ffb703')),
  scene('Spice Merchant Arcade', 2, 11, 'arch', 'none', ['SPICES', 'SAFFRON', 'TEA', 'DATES'], P('#f7b267', '#fdeeda', '#b5651d', '#8a4b2a', '#9a6a45', '#ecd3a8', '#6f1d1b', '#d00000', '#ffba08')),
  scene('Old Station Platform', 2, 12, 'station', 'steam', ['TRAINS', 'PLATFORM 2', 'LUGGAGE', 'NEWS'], P('#a9c6de', '#eef4f8', '#6a7f94', '#4c5d70', '#6b6f76', '#c9bda6', '#5c3d2e', '#c1121f', '#f4a261')),
  // Chapter 4 — The Night Fair (60 differences)
  scene('Ferris Wheel Midway', 3, 11, 'ferris', 'stars', ['RIDES', 'TICKETS', 'CANDY', 'PRIZES'], P('#241447', '#6a3a7a', '#3a2560', '#2c1c4a', '#3d2b58', '#8a6aa8', '#1d1236', '#ff70a6', '#ffd670')),
  scene('Night Market Lanterns', 3, 12, 'pagoda', 'stars', ['NOODLES', 'LANTERNS', 'DUMPLINGS', 'TEA'], P('#1d2a5c', '#7a4a7a', '#35406e', '#28304f', '#4a3a5c', '#a8875e', '#5c2e4a', '#ff5964', '#ffe74c')),
  scene('Carousel Corner', 3, 12, 'carousel', 'stars', ['CAROUSEL', 'HORSES', 'MUSIC', 'RING'], P('#31235c', '#8a4a6e', '#453068', '#33234f', '#4c3862', '#9a7a8c', '#241a3d', '#ffd166', '#ef476f')),
  scene('Firefly Festival Green', 3, 12, 'bandstand', 'fireflies', ['FESTIVAL', 'DANCE', 'CAKES', 'SONGS'], P('#173a3a', '#3a6e5c', '#24504a', '#1a3d38', '#2c5c48', '#a8b88a', '#12302c', '#ffe74c', '#ff8fa3')),
  scene('The Grand Bazaar', 3, 13, 'dome', 'stars', ['SILK', 'LAMPS', 'CARPETS', 'GOLD'], P('#3d1d5c', '#a85a4a', '#5c2e52', '#452340', '#5c4038', '#c9a06a', '#2c1430', '#ffb703', '#06d6a0')),
  // Chapter 5 — Far Places (52 differences)
  scene('Snowy Village Post', 4, 12, 'tower', 'snow', ['POST', 'COCOA', 'SKIS', 'MAIL'], P('#a8c8e8', '#eef6fd', '#7a9ab8', '#5a7a9c', '#dfeaf4', '#f4f9fd', '#7a4a3a', '#c1121f', '#ffb703')),
  scene('Desert Caravan Camp', 4, 13, 'dunes', 'dust', ['WATER', 'DATES', 'TENTS', 'MAPS'], P('#f4a261', '#fdeeda', '#d9a05b', '#b57e42', '#e0b878', '#f2dcbb', '#8a5a2e', '#9d0208', '#2a9d8f')),
  scene('Jungle Temple Steps', 4, 13, 'temple', 'leaves', ['TEMPLE', 'GUIDES', 'FRUIT', 'SHADE'], P('#7fc8a9', '#e8f8e0', '#3d7a5c', '#2c5c44', '#3f7a4d', '#d8c9a3', '#5c4a32', '#ffb703', '#ef476f')),
  scene('The Last Lighthouse', 4, 14, 'lighthouse', 'gulls', ['LIGHT', 'KEEPER', 'ROCKS', 'STORM'], P('#5a7aa8', '#d8e6f2', '#42587a', '#2f425c', '#4a5c6e', '#b8a888', '#8c2e2e', '#ffd166', '#e63946')),
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences, 0);
export const TOTAL_SCENES = SCENES.length;

export function scenesInChapter(chapterIndex) {
  return SCENES.map((s, i) => ({ scene: s, index: i })).filter((entry) => entry.scene.chapter === chapterIndex);
}

export function chapterDifferenceTotal(chapterIndex) {
  return scenesInChapter(chapterIndex).reduce((sum, entry) => sum + entry.scene.differences, 0);
}
