// Tests for image-optimizer.mjs. Run: npm run test:js
// Each test works in a small fake repository in a temporary folder (the optimizer works on paths relative to
// the working directory, like the npm script). Fixture images are generated with sharp: a flat PNG (a screenshot,
// where lossless WebP wins), a noisy PNG (a photo saved as PNG, where lossy wins) and a two-frame GIF.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import sharp from 'sharp';
import {
  convert, hasModernSibling, isCandidate, listFiles, listTextFiles, optimizeImages, updateReferences,
} from './image-optimizer.mjs';

const startDir = process.cwd();
let repo;

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'image-optimizer-'));
  process.chdir(repo);
});
afterEach(() => {
  process.chdir(startDir);
  rmSync(repo, { recursive: true, force: true });
});

/**
 * Writes a file in the fake repository, creating its folders.
 *
 * @param {string} path The path relative to the repository.
 * @param {string|Buffer} content The file content.
 */
const put = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

/**
 * Creates a flat single-colour image, like a screenshot or drawing.
 *
 * @param {number} width The width in pixels.
 * @param {string} [colour] The background colour.
 * @returns {Promise<Buffer>} The PNG.
 */
const flatPng = (width, colour = '#3355aa') =>
  sharp({ create: { width, height: 20, channels: 3, background: colour } }).png().toBuffer();

/**
 * Creates a noisy image, like a photo saved as PNG: lossless WebP is far larger than lossy for it.
 *
 * @returns {Promise<Buffer>} The PNG.
 */
const noisyPng = () =>
  sharp({ create: { width: 200, height: 200, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 60 } } }).png().toBuffer();

/**
 * Creates a two-frame animated GIF.
 *
 * @returns {Promise<Buffer>} The GIF.
 */
const animatedGif = async () => sharp([await flatPng(20, '#ff0000'), await flatPng(20, '#0000ff')], { join: { animated: true } })
  .gif().toBuffer();

/**
 * Tells whether a WebP file uses lossless compression (a VP8L chunk) rather than lossy (VP8).
 *
 * @param {string} path Path to the WebP file.
 * @returns {boolean} True for lossless.
 */
const isLosslessWebp = (path) => readFileSync(path).subarray(12, 16).toString('latin1') === 'VP8L';

/**
 * Reads an image's metadata from memory: sharp keeps a file it opened by path locked on Windows, which would
 * stop the temporary folder from being deleted.
 *
 * @param {string} path Path to the image.
 * @returns {Promise<import('sharp').Metadata>} The metadata.
 */
const metadataOf = (path) => sharp(readFileSync(path)).metadata();

test('lists every file under a folder with forward slashes', () => {
  put('assets/images/2026/01/a.png', '');
  put('assets/images/b.webp', '');
  assert.deepEqual(listFiles('assets/images').sort(), ['assets/images/2026/01/a.png', 'assets/images/b.webp']);
});

test('picks PNG, JPEG and GIF of the minimum size that are not a <picture> fallback', () => {
  const logged = [];
  /**
   * Collects a progress line from the optimizer.
   *
   * @param {string} message The line.
   */
  const log = (message) => {
    logged.push(message);
  };
  put('assets/images/big.png', Buffer.alloc(2048));
  put('assets/images/small.jpg', Buffer.alloc(100));
  put('assets/images/drawing.svg', Buffer.alloc(2048));
  put('assets/images/banner.png', Buffer.alloc(2048));
  put('assets/images/banner.webp', '');

  assert.equal(isCandidate('assets/images/big.png', 1, log), true);
  assert.equal(isCandidate('assets/images/small.jpg', 1, log), false);
  assert.equal(isCandidate('assets/images/small.jpg', 0, log), true);
  assert.equal(isCandidate('assets/images/drawing.svg', 0, log), false);
  assert.equal(hasModernSibling('assets/images/banner.png'), true);
  assert.equal(isCandidate('assets/images/banner.png', 0, log), false);
  assert.deepEqual(logged, ['assets/images/banner.png: skipped, it is the fallback of a .webp/.avif version']);
});

test('lists the text files that can refer to images and skips missing folders', () => {
  put('_posts/2026-01-01-post.md', '');
  put('_posts/notes.txt', '');
  put('_includes/head.html', '');
  put('_data/theme.yml', '');
  put('about.md', '');
  put('_config.yml', '');
  put('Gemfile', '');
  assert.deepEqual(listTextFiles().sort(), [
    '_config.yml', '_data/theme.yml', '_includes/head.html', '_posts/2026-01-01-post.md', 'about.md',
  ]);
});

test('converts a screenshot PNG to lossless WebP, no wider than the maximum', async () => {
  put('shot.png', await flatPng(400));
  await convert({ file: 'shot.png', outFile: 'shot.webp', jpeg: false }, 100);
  const { format, width } = await metadataOf('shot.webp');
  assert.deepEqual([format, width], ['webp', 100]);
  assert.equal(isLosslessWebp('shot.webp'), true);
});

test('converts a photo saved as PNG, and any JPEG, to lossy WebP', async () => {
  put('photo.png', await noisyPng());
  put('photo.jpg', await sharp(await noisyPng()).jpeg().toBuffer());
  await convert({ file: 'photo.png', outFile: 'from-png.webp', jpeg: false }, 1600);
  await convert({ file: 'photo.jpg', outFile: 'from-jpg.webp', jpeg: false }, 1600);
  assert.equal(isLosslessWebp('from-png.webp'), false);
  assert.equal(isLosslessWebp('from-jpg.webp'), false);
  // Small images are not enlarged.
  assert.equal((await metadataOf('from-png.webp')).width, 200);
});

test('keeps the frames of an animated GIF and writes front matter images as JPEG', async () => {
  put('wheel.gif', await animatedGif());
  put('cover.png', await flatPng(40));
  await convert({ file: 'wheel.gif', outFile: 'wheel.webp', jpeg: false }, 1600);
  await convert({ file: 'cover.png', outFile: 'cover.jpg', jpeg: true }, 1600);
  const wheel = await metadataOf('wheel.webp');
  assert.deepEqual([wheel.format, wheel.pages], ['webp', 2]);
  assert.equal((await metadataOf('cover.jpg')).format, 'jpeg');
});

test('points every reference at the new file and counts the files changed', () => {
  put('_posts/a.md', '![x](/assets/images/a.png) and again /assets/images/a.png');
  put('_posts/b.md', 'nothing here');
  const touched = updateReferences(['_posts/a.md', '_posts/b.md'], '/assets/images/a.png', 'assets/images/a.webp');
  assert.equal(touched, 1);
  assert.equal(readFileSync('_posts/a.md', 'utf8'), '![x](/assets/images/a.webp) and again /assets/images/a.webp');
  assert.equal(readFileSync('_posts/b.md', 'utf8'), 'nothing here');
});

test('optimizes a whole repository: front matter image to JPEG, body images to WebP', async () => {
  put('assets/images/2026/01/cover.png', await flatPng(40));
  put('assets/images/2026/01/inline.png', await flatPng(40, '#aa5533'));
  put('_posts/2026-01-01-post.md', [
    '---', 'image: /assets/images/2026/01/cover.png', '---',
    '![Cover]({{ "/assets/images/2026/01/cover.png" | relative_url }})',
    '![Inline](/assets/images/2026/01/inline.png)',
  ].join('\n'));
  const logged = [];

  const converted = await optimizeImages({ minKb: 0, log: (message) => logged.push(message) });

  assert.equal(converted, 2);
  assert.deepEqual(listFiles('assets/images').sort(), ['assets/images/2026/01/cover.jpg', 'assets/images/2026/01/inline.webp']);
  const post = readFileSync('_posts/2026-01-01-post.md', 'utf8');
  assert.match(post, /^image: \/assets\/images\/2026\/01\/cover\.jpg$/m);
  assert.match(post, /\/assets\/images\/2026\/01\/inline\.webp\)/);
  assert.equal(logged.length, 2);
  assert.match(logged[0], /^assets\/images\/2026\/01\/cover\.png -> assets\/images\/2026\/01\/cover\.jpg: \d+ KB -> \d+ KB, 1 file\(s\) updated$/);
});

test('converts only the given paths, and says so when nothing qualifies', async () => {
  put('assets/images/a.png', await flatPng(40));
  put('assets/images/b.png', await flatPng(40));
  const logged = [];
  /**
   * Collects a progress line from the optimizer.
   *
   * @param {string} message The line.
   */
  const log = (message) => {
    logged.push(message);
  };

  assert.equal(await optimizeImages({ paths: ['assets\\images\\a.png'], minKb: 0, log }), 1);
  assert.equal(existsSync('assets/images/a.webp'), true);
  assert.equal(existsSync('assets/images/b.png'), true);

  assert.equal(await optimizeImages({ minKb: 1000, log }), 0);
  assert.equal(logged.at(-1), 'No PNG, JPEG or GIF of 1000 KB or more.');
});
