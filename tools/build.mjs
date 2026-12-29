/* Builds the files that players download, index.html, sw.js and manifest.webmanifest, from src/ and stories/.
     npm run build   writes them
     npm run check   only checks that they match the source, and fails when they do not */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { ABOUT, page } from './page.mjs';
import { GAME } from '../src/credits.js';
import { SONGS } from '../src/music.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const { homepage } = JSON.parse(await readFile(`${root}package.json`, 'utf8'));

const icon = (name, size, purpose) => ({
  src: `icons/${name}-${size}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
  purpose,
});
const picture = (name, sizes, form, label) => ({
  src: `screenshots/${name}.jpg`,
  sizes,
  type: 'image/jpeg',
  form_factor: form,
  label,
});

// what a phone needs to know to install the game
const manifest = {
  id: new URL(homepage).pathname,
  name: GAME.name,
  short_name: GAME.name,
  description: ABOUT,
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#fffdf4',
  theme_color: '#10322a',
  lang: 'fil',
  dir: 'ltr',
  categories: ['education', 'games', 'kids'],
  icons: [
    icon('icon', 192, 'any'),
    icon('icon', 512, 'any'),
    icon('maskable', 192, 'maskable'),
    icon('maskable', 512, 'maskable'),
  ],
  screenshots: [
    picture('phone-cover', '824x1784', 'narrow', 'Ang cover: ang pamilya at ang umaapaw na basurahan nila'),
    picture('phone-choice', '824x1784', 'narrow', 'Isang choice sa kuwento: ano ang gagawin sa usok sa kabilang bahay'),
    picture('phone-sorting', '824x1784', 'narrow', 'Segregation: saan itatapon ang bawat basura'),
    picture('phone-kap', '824x1784', 'narrow', 'Sa ikatlong kuwento, ang player mismo ang Kap'),
    picture('wide-cover', '1688x780', 'wide', 'Ang cover kapag nakahiga ang phone'),
  ],
};

// Everything that is kept on the device for playing without internet. './' is index.html.
const OFFLINE = [
  './',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  ...Object.values(SONGS).map((song) => `./${song.file}`),
];

/* The version is a fingerprint of the offline files. When any of them changes, so does sw.js, and that is what tells
   an installed copy of the game to download the update. */
async function serviceWorker(made) {
  const template = await readFile(`${root}src/sw.template.js`, 'utf8');
  const files = {};
  const version = createHash('sha256').update(template);
  for (const file of OFFLINE) {
    const bytes = made[file] ?? (await readFile(root + file));
    files[file] = `sha256-${createHash('sha256').update(bytes).digest('base64')}`;
    version.update(file).update(files[file]);
  }
  return template
    .replaceAll('{{version}}', version.digest('hex').slice(0, 12))
    .replace('{{files}}', () => JSON.stringify(files, null, 2));
}

const html = await page(root, { pwa: true, home: homepage });
const install = `${JSON.stringify(manifest, null, 2)}\n`;
const outputs = {
  'index.html': html,
  'manifest.webmanifest': install,
  'sw.js': await serviceWorker({ './': html, './manifest.webmanifest': install }),
};

if (process.argv.includes('--check')) {
  const stale = [];
  for (const [file, text] of Object.entries(outputs))
    if ((await readFile(root + file, 'utf8').catch(() => '')) !== text) stale.push(file);
  if (stale.length) {
    console.error(`Not up to date with the source: ${stale.join(', ')}. Run: npm run build`);
    process.exit(1);
  }
  console.log('index.html, sw.js and manifest.webmanifest match the source.');
} else {
  for (const [file, text] of Object.entries(outputs)) await writeFile(root + file, text);
  console.log(`Built index.html (${Math.round(html.length / 1024)} KB), sw.js and manifest.webmanifest.`);
}
