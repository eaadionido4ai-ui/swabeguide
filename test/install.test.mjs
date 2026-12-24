// What phones download: every file is there, with the size the manifest gives, and exactly as sw.js expects it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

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

test('the page cannot send anything, and asks for nothing from other sites', async () => {
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /connect-src 'none'/);
  for (const [, link] of page.matchAll(/<(?:link|script|img|iframe)\b[^>]*?\b(?:href|src)="([^"]*)"/g))
    assert.doesNotMatch(link, /^(https?:)?\/\//, link);
});
