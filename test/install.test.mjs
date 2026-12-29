// What phones download: every file is there, with the size the manifest gives, and exactly as sw.js expects it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { FIRST_SONG, SONGS } from '../src/music.js';

const read = (file) => readFile(new URL(`../${file}`, import.meta.url));
const manifest = JSON.parse(await read('manifest.webmanifest'));

function size(bytes) {
  if (bytes.readUInt32BE(0) === 0x89504e47) return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`; // PNG
  for (let at = 2; at < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const mark = bytes[at + 1]; // JPEG: the size is in its "start of frame" part
    if (mark >= 0xc0 && mark <= 0xc2) return `${bytes.readUInt16BE(at + 7)}x${bytes.readUInt16BE(at + 5)}`;
  }
  return '?';
}

test('the icons and pictures have the sizes that the manifest gives', async () => {
  for (const { src, sizes } of [...manifest.icons, ...manifest.screenshots])
    assert.equal(size(await read(src)), sizes, src);
});

test('both songs are there, long enough for their loops, and kept for playing offline', async () => {
  assert.ok(SONGS[FIRST_SONG]);
  const worker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  for (const { file, loop, phrase } of Object.values(SONGS)) {
    const bytes = await read(file);
    assert.equal(bytes.toString('latin1', 0, 3), 'ID3', `${file} is not an MP3 file with a title`);
    assert.ok((bytes.length * 8) / 96000 > loop + 0.2, `${file} is shorter than its loop`); // 96 kbit in a second
    assert.ok(Math.abs(loop / phrase - Math.round(loop / phrase)) < 0.001, `${file} does not hold whole phrases`);
    assert.ok(worker.includes(`"./${file}"`), `${file} is not kept for playing offline`);
  }
});

test('sw.js keeps exactly these files, with the right fingerprints', async () => {
  const files = JSON.parse(
    /const FILES = (\{[^}]*\});/.exec(await readFile(new URL('../sw.js', import.meta.url), 'utf8'))[1],
  );
  for (const { src } of manifest.icons) assert.ok(files[`./${src}`], `${src} is not kept for playing offline`);
  for (const [file, hash] of Object.entries(files)) {
    const bytes = await read(file === './' ? 'index.html' : file);
    assert.equal(`sha256-${createHash('sha256').update(bytes).digest('base64')}`, hash, file);
  }
});

test('the page asks only for its own files, and nothing goes to another site', async () => {
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /connect-src 'self'; form-action 'none'/);
  for (const [, link] of page.matchAll(/<(?:link|script|img|iframe)\b[^>]*?\b(?:href|src)="([^"]*)"/g))
    assert.doesNotMatch(link, /^(https?:)?\/\//, link);
});
