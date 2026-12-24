// Ang mga proyektong mapagpipilian sa plano ng barangay. One drawing for each, on a 48 x 48 field, used on the cards and on the 3D board.
// Each shape is [path, fill, line, width of the line].
const K = '#10322a',
  dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const PROY = {
  // a compost box with a sprout
  kompostan: [
    '#d9efc6',
    [
      ['M9 23C12 15.500 36 15.500 39 23Z', '#5a3b26', K, 2.4],
      ['M7.500 22.500H40.500L38 43.500H10Z', '#b9774a', K, 2.4],
      ['M9.500 29.500H38.500M10.500 36.500H37.500', null, '#8a5436', 2.4],
      ['M24 19V9.500', null, '#2f9e5b', 3.2],
      ['M24 13.500C17 14.500 13 10.500 13 5.500C19.500 5 24 7.500 24 13.500Z', '#5cb845', K, 2],
      ['M24 10.500C24 5 28.500 2.500 35 2.800C35 8.500 30.500 11.800 24 10.500Z', '#8bdc5c', K, 2],
    ],
  ],
  // a house, and the pushcart that comes by
  kolekta: [
    '#cfe6fb',
    [
      ['M8.500 21H29.500V39.500H8.500Z', '#fff4dc', K, 2.4],
      ['M4 22L19 7L34 22Z', '#e4473a', K, 2.4],
      ['M15.500 28.500H22.500V39.500H15.500Z', '#a8693f', K, 2],
      ['M26 27H44.500L42 38.500H28.500Z', '#2d7ee0', K, 2.4],
      ['M31 27L32 21.500H37L37.500 27', '#8fdcf7', K, 2],
      [dot(31, 42.5, 3), '#fffdf4', K, 2.4],
      [dot(40, 42.5, 3), '#fffdf4', K, 2.4],
    ],
  ],
  // a sachet and a juice box
  ipunan: [
    '#cdeeea',
    [
      ['M5.500 12.500H22.500V42.500H5.500Z', '#12a59a', K, 2.4],
      ['M6 17H22M6 38H22', null, '#bff0ea', 2.2],
      [dot(11.5, 29.5, 3.4), '#e8fffb', null, 0],
      [dot(17, 24, 2.3), '#e8fffb', null, 0],
      ['M26.500 19.500H42.500V42.500H26.500Z', '#ffb01f', K, 2.4],
      ['M26.500 19.500L30 12.500H39L42.500 19.500Z', '#ffd98a', K, 2.4],
      ['M36.500 12.500V5.500L41.500 3.500', null, '#e4473a', 2.8],
      [dot(34.5, 31, 5), '#fff4dc', null, 0],
      ['M34.500 26V36M29.500 31H39.500', null, '#ffb01f', 1.6],
    ],
  ],
  // a teaching board with the four colors
  turuan: [
    '#ffe9a8',
    [
      ['M13 34L8.500 45M35 34L39.500 45', null, '#a8693f', 3.4],
      ['M4.500 7H43.500V34.500H4.500Z', '#fffdf4', K, 2.4],
      ['M10 13.500H16V26.500H10Z', '#2fa84f', null, 0],
      ['M17.800 13.500H23.300V26.500H17.800Z', '#2d7ee0', null, 0],
      ['M25 13.500H30.500V26.500H25Z', '#30343f', null, 0],
      ['M32.300 13.500H38.300V26.500H32.300Z', '#e0382a', null, 0],
      ['M10 30.500H38', null, '#b9c4b4', 2],
    ],
  ],
  // a hill of waste, far too big for one barangay
  landfill: [
    '#e5d7c0',
    [
      ['M2.500 42.500C8 27 14.500 17 24 17C33.500 17 40 27 45.500 42.500Z', '#8a6a45', K, 2.4],
      ['M8.500 34C18 30.500 30 37 39.500 33M13.500 26C20 23.500 28 28.500 34.500 25', null, '#5a4326', 2.4],
      ['M15 38.500H19.500V41.500H15ZM29 28.500H33V31.500H29Z', '#e4473a', null, 0],
      ['M22 20.500H26V23.500H22ZM33.500 37.500H37V40.500H33.500Z', '#8fdcf7', null, 0],
      [
        'M9 11.500C11 9.500 13 9.500 14.500 11.500C16 9.500 18 9.500 20 11.500M30 7.500C31.600 6 33.200 6 34.500 7.500C35.800 6 37.400 6 39 7.500',
        null,
        K,
        2,
      ],
    ],
  ],
  // a drum on fire
  sunugan: [
    '#ffdcc2',
    [
      ['M12 29H36V44H12Z', '#6b7280', K, 2.4],
      ['M12 34.500H36', null, '#3a3f4a', 2.2],
      [
        'M24.500 3C29 10.500 36.500 13.500 35 22.500C33.800 28.500 29.500 30.500 24 30.500C18.500 30.500 13.500 28.500 13 21.500C12.800 17 16 15 17.500 10.500C20 13.500 23 11.500 24.500 3Z',
        '#ff8a2a',
        K,
        2.4,
      ],
      [
        'M24.500 15.500C26.500 19.500 29.500 20.500 29 24.500C28.600 27.500 26.500 28.700 24 28.700C21.500 28.700 19.200 27.500 19 24.500C19 21.500 23 20.500 24.500 15.500Z',
        '#ffd23c',
        null,
        0,
      ],
    ],
  ],
  // a golden bust of Kap
  estatwa: [
    '#f3e6ff',
    [
      ['M10 38.500H38V44.500H10Z', '#b9b2a6', K, 2.4],
      ['M15 33.500H33V38.500H15Z', '#d8d2c6', K, 2.4],
      ['M12.500 33.500C12.500 26 17.500 23.500 24 23.500C30.500 23.500 35.500 26 35.500 33.500Z', '#f0c33c', K, 2.4],
      [dot(24, 14, 8.2), '#f0c33c', K, 2.4],
      ['M20.500 13V13.500M27.500 13V13.500M20.500 17C22.500 19 25.500 19 27.500 17', null, '#8a6414', 2.2],
      ['M40 6V12M37 9H43M7 14V19M4.500 16.500H9.500', null, '#e0a100', 2.2],
    ],
  ],
  // a cake with candles
  handaan: [
    '#ffdbe6',
    [
      ['M8 29H40V43.500H8Z', '#ff9dbb', K, 2.4],
      [
        'M8 29.500C8 22.500 40 22.500 40 29.500V32.500C37 36 35 31.500 32 34C29 36.500 27 32 24 34C21 36 19 32 16 34C13 36 11 32.500 8 32.500Z',
        '#fffdf4',
        K,
        2.4,
      ],
      ['M16.500 24V15.500M24 23.500V13.500M31.500 24V15.500', null, '#2d7ee0', 3.2],
      [dot(16.5, 11, 2.4), '#ffb01f', K, 1.6],
      [dot(24, 9, 2.4), '#ffb01f', K, 1.6],
      [dot(31.5, 11, 2.4), '#ffb01f', K, 1.6],
    ],
  ],
};
export const proyekto = (id) => PROY[id];
export const proySVG = (id) => {
  const [bg, l] = PROY[id];
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/>${l.map(([d, f, s, w]) => `<path d="${d}" fill="${f ?? 'none'}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`).join('')}</svg>`;
};
// the same drawing on a canvas, s wide, with its middle at x, y
export function drawProy(g, id, x, y, s, r = 0.18) {
  const [bg, l] = PROY[id];
  g.save();
  g.translate(x - s / 2, y - s / 2);
  g.scale(s / 48, s / 48);
  g.beginPath();
  g.roundRect(0, 0, 48, 48, 48 * r);
  g.fillStyle = bg;
  g.fill();
  g.strokeStyle = K;
  g.lineWidth = 1.6;
  g.stroke();
  g.translate(3, 3);
  g.scale(0.875, 0.875);
  g.lineCap = g.lineJoin = 'round';
  for (const [d, f, k, w] of l) {
    const p = new Path2D(d);
    if (f) {
      g.fillStyle = f;
      g.fill(p);
    }
    if (k) {
      g.strokeStyle = k;
      g.lineWidth = w;
      g.stroke(p);
    }
  }
  g.restore();
}
// "P35,000" as a number, and back
export const piso = (t) => +String(t ?? '').replace(/\D/g, '');
export const halaga = (n) => 'P' + String(n).replace(/\B(?=(\d{3})+$)/g, ',');
