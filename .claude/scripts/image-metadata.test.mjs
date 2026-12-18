// Tests for image-metadata.mjs. Run: npm run test:js
// Fixtures are generated with sharp in a temporary folder: a small image with EXIF (GPS and device), XMP and an
// ICC profile, so the tests need no binary files in the repository.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';
import { findPrivateMetadata, listImages, privateMetadata, stripPrivateMetadata } from './image-metadata.mjs';

const dir = mkdtempSync(join(tmpdir(), 'image-metadata-'));
after(() => rmSync(dir, { recursive: true, force: true }));

const EXIF = {
  IFD0: { Make: 'Phone maker', Model: 'Phone 15' },
  IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '52/1 13/1 0/1' },
};
const XMP = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"/></x:xmpmeta>';

// A 40 × 20 image; with Orientation 6 a viewer shows it rotated a quarter turn (20 × 40).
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
  for (const name of ['2026/12/a.JPG', '2026/12/b.webp', '2026/12/c.svg', 'notes.md', 'd.png']) writeFileSync(join(root, name), '');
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
