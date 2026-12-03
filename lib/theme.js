// One-click colour themes. "navy" = sidebar / headers / dark surfaces, "brand" = buttons, links, highlights (RGB triplets).
export const THEMES = [
  { key: 'navy', name: 'Navy Blue', navy: [15, 31, 61], brand: [37, 99, 235] },
  { key: 'emerald', name: 'Emerald', navy: [6, 47, 40], brand: [5, 150, 105] },
  { key: 'indigo', name: 'Indigo', navy: [30, 27, 75], brand: [79, 70, 229] },
  { key: 'purple', name: 'Purple', navy: [46, 16, 81], brand: [147, 51, 234] },
  { key: 'rose', name: 'Rose', navy: [76, 5, 25], brand: [225, 29, 72] },
  { key: 'orange', name: 'Orange', navy: [67, 20, 7], brand: [234, 88, 12] },
  { key: 'teal', name: 'Teal', navy: [8, 51, 68], brand: [13, 148, 136] },
  { key: 'charcoal', name: 'Charcoal', navy: [24, 24, 27], brand: [63, 63, 70] },
];
export const themeOf = (key) => THEMES.find((t) => t.key === key) || THEMES[0];
export const themeCss = (key) => { const t = themeOf(key); return `:root{--navy:${t.navy.join(' ')};--brand:${t.brand.join(' ')}}`; };
export const themeHex = (key) => '#' + themeOf(key).navy.map((x) => x.toString(16).padStart(2, '0')).join('');
