// Tests for image-metadata.mjs. Run: npm run test:js
// Fixtures are generated with sharp in a temporary folder: a small image with EXIF (GPS and device), XMP and an
// ICC profile, so the tests need no binary files in the repository.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { checkImages, findPrivateMetadata, listImages, privateMetadata, stripPrivateMetadata } from './image-metadata.mjs';

const dir = mkdtempSync(join(tmpdir(), 'image-metadata-'));
after(() => rmSync(dir, { recursive: true, force: true }));

const EXIF = {
  IFD0: { Make: 'Phone maker', Model: 'Phone 15' },
  IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '52/1 13/1 0/1' },
};
const XMP = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"/></x:xmpmeta>';

/**
 * Creates a 40 × 20 test photo; with Orientation 6 a viewer shows it rotated a quarter turn (20 × 40).
 *
 * @param {string} format The sharp output format, such as jpeg or png.
 * @returns {import('sharp').Sharp} The image pipeline, ready to have metadata added.
 */
const photo = (format) => sharp({ create: { width: 40, height: 20, channels: 3, background: '#c8a26a' } })
  .withMetadata({ orientation: 6 }).withExifMerge(EXIF).withXmp(XMP).withIccProfile('p3').toFormat(format).toBuffer();

test('names the private metadata blocks and ignores the colour profile', () => {
  assert.deepEqual(privateMetadata({ exif: Buffer.from('x'), xmp: Buffer.from('y'), icc: Buffer.from('z') }), ['EXIF', 'XMP']);
  assert.deepEqual(privateMetadata({ iptc: Buffer.from('x') }), ['IPTC']);
  assert.deepEqual(privateMetadata({ icc: Buffer.from('z') }), []);
});

test('lists raster images in nested folders, without SVG or other files', () => {
  const root = join(dir, 'list');
  mkdirSync(join(root, '2026', '12'), { recursive: true });
  for (const name of ['2026/12/a.JPG', '2026/12/b.webp', '2026/12/c.svg', 'notes.md', 'd.png']) {
    writeFileSync(join(root, name), '');
  }
  const found = listImages(root).map((p) => p.slice(root.replaceAll('\\', '/').length + 1)).sort();
  assert.deepEqual(found, ['2026/12/a.JPG', '2026/12/b.webp', 'd.png']);
});

for (const format of ['jpeg', 'png', 'webp']) {
  test(`strips EXIF and XMP from ${format}, keeps the colour profile and the orientation`, async () => {
    const file = join(dir, `photo.${format}`);
    writeFileSync(file, await photo(format));
    assert.deepEqual(await findPrivateMetadata(file), ['EXIF', 'XMP']);

    await stripPrivateMetadata(file);

    const meta = await sharp(readFileSync(file)).metadata();
    assert.deepEqual(privateMetadata(meta), []);
    assert.ok(meta.icc, 'colour profile kept');
    assert.deepEqual([meta.width, meta.height], [20, 40], 'EXIF orientation applied before the tag was removed');
  });
}

test('refuses a format it cannot write back', async () => {
  const file = join(dir, 'vector.svg');
  writeFileSync(file, '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>');
  await assert.rejects(stripPrivateMetadata(file), /cannot re-encode format "svg"/);
});

/**
 * Collects what checkImages prints, so the tests can compare it.
 *
 * @returns {{ out: { log: string[], error: string[] }, log: (message: string) => void, error: (message: string) => void }}
 *   The collected messages per stream, and the two functions to pass to checkImages.
 */
const capture = () => {
  const out = { log: [], error: [] };
  return { out, log: (message) => out.log.push(message), error: (message) => out.error.push(message) };
};

test('checkImages passes clean images and fails on private metadata, naming the fix', async () => {
  const clean = join(dir, 'clean.webp');
  const dirty = join(dir, 'dirty.jpg');
  writeFileSync(clean, await sharp({ create: { width: 4, height: 4, channels: 3, background: '#fff' } }).webp().toBuffer());
  writeFileSync(dirty, await photo('jpeg'));

  const ok = capture();
  assert.equal(await checkImages([clean], ok), 0);
  assert.deepEqual(ok.out, { log: ['OK: no private metadata in the images.'], error: [] });

  const bad = capture();
  assert.equal(await checkImages([clean, dirty], bad), 1);
  assert.equal(bad.out.error[0], `${dirty}: contains EXIF, XMP metadata`);
  assert.match(bad.out.error[1], /1 image\(s\) with private metadata.*npm run images:strip/s);
});

test('checkImages with strip cleans the flagged images and reports what it removed', async () => {
  const dirty = join(dir, 'strip-me.png');
  writeFileSync(dirty, await photo('png'));

  const run = capture();
  assert.equal(await checkImages([dirty], { ...run, strip: true }), 0);
  assert.deepEqual(run.out, { log: [`${dirty}: removed EXIF, XMP`], error: [] });
  assert.deepEqual(await findPrivateMetadata(dirty), []);

  const again = capture();
  assert.equal(await checkImages([dirty], { ...again, strip: true }), 0);
  assert.deepEqual(again.out.log, ['No images with private metadata.']);
});
