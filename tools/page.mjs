/* Puts the whole game into one HTML page: the words, the code, the styles, the fonts and the pictures of the waste items.
   dev: a page for the tests, not minified. pwa: the installable page, with the tags that phones look for.
   alone: a single file that needs nothing beside it, so the two songs go inside too. The other pages get them from the folder music/. */
import { readFile } from 'node:fs/promises';
import * as esbuild from 'esbuild';
import { GAME } from '../src/credits.js';
import { SONGS } from '../src/music.js';
import { titik } from '../src/titik.js';

export const LONG = GAME.long.replace(/[[\]]/g, '');
export const ABOUT = `${GAME.name}: ${LONG}. ${GAME.about}`;

const attribute = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// what makes a phone offer to install the game, and what shows under its link when somebody shares it
const installTags = (home) => `<meta name="description" content="${attribute(ABOUT)}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="icons/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${attribute(GAME.name)}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website">
<meta property="og:locale" content="tl_PH">
<meta property="og:title" content="${attribute(`${GAME.name}: ${GAME.hook}`)}">
<meta property="og:description" content="${attribute(GAME.about)}">
<meta property="og:url" content="${home}">
<meta property="og:image" content="${home}screenshots/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;

const licenses = (three) =>
  `
<!-- SWABE Guide: Solid Waste Management Actions for a Better Environment. Conceptualized and developed with AI assistance by Edward Andrew A. Dionido, Science Research Specialist II, UPRI. Built on the HANDAventures engine. SWEET takes her name from the DENR's Solid Waste Enforcers and Educators Team, and is not an official DENR mascot.

three.js: ${three.trim()}

Fonts: Bowlby One and Playpen Sans, SIL Open Font License 1.1, https://openfontlicense.org -->
`.replace(/[\u2013\u2014]/g, '-');

// The replacement is a function, so that "$&" and the like in the code are kept as they are.
const fill = (template, values) =>
  Object.entries(values).reduce((text, [slot, value]) => {
    if (text.split(slot).length !== 2) throw new Error(`src/index.html needs ${slot} exactly once`);
    return text.replace(slot, () => value);
  }, template);

export async function bundle(root, entry, dev = false, pwa = false) {
  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2020',
    minify: !dev,
    define: { DEV: String(dev), PWA: String(pwa) },
    legalComments: 'none', // the licenses are in the comment at the end of the page
    logLevel: 'warning',
    charset: 'utf8',
  });
  return result.outputFiles[0].text;
}

export async function page(root, { entry = 'src/main.js', dev = false, pwa = false, alone = false, home = '' } = {}) {
  const base64 = async (file) => (await readFile(root + file)).toString('base64');
  const face = async (name, weight, file) =>
    `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${await base64(file)}) format("woff2")}`;
  const fonts = [
    await face('Bowlby One', 400, 'fonts/bowlby.woff2'),
    await face('Playpen Sans', 500, 'fonts/playpen-500.woff2'),
    await face('Playpen Sans', 700, 'fonts/playpen-700.woff2'),
  ];
  const code = await bundle(root, entry, dev, pwa);
  const songs = {};
  if (alone) for (const [id, { file }] of Object.entries(SONGS)) songs[id] = await base64(file);
  const html = fill(await readFile(`${root}src/index.html`, 'utf8'), {
    '/*@FONTS*/': `${fonts.join('')}\n:root{--atlas:url(data:image/webp;base64,${await base64('assets/items.webp')})}`,
    '{{connect}}': alone ? "'none'" : "'self'", // the page may ask only for files beside it, which are the songs
    '<!--@PWA-->\n': pwa ? `${installTags(home)}\n` : '',
    '<!--@TITIK-->': titik(GAME.long),
    '/*@APP*/':
      (alone ? `globalThis.SWABE_MUSIC=${JSON.stringify(songs)};\n` : '') + code.replace(/<\/script/gi, '<\\/script'),
  });
  const three = await readFile(`${root}node_modules/three/LICENSE`, 'utf8');
  return html + licenses(three);
}
