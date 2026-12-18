// Finds and removes private metadata in images: EXIF (GPS location, camera or phone model, date taken),
// XMP (editing software, author) and IPTC (captions, keywords, author). Colour profiles (ICC) stay, because
// dropping them can change how a photo's colours look, and they say nothing about where or by whom it was taken.
// Used by check-images.mjs (npm run check:images and npm run images:strip); tested in image-metadata.test.mjs.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export const IMAGE_FILE = /\.(jpe?g|png|webp|gif|avif|tiff?)$/i;

// All raster images under `dir`, with forward slashes (SVG has no EXIF and is checked by the diagram scripts).
export function listImages(dir = 'assets/images') {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return listImages(path);
    return IMAGE_FILE.test(name) ? [path.replaceAll('\\', '/')] : [];
  });
}

// Names of the private metadata blocks in a sharp metadata object, in a fixed order; empty when the image is clean.
export const privateMetadata = (meta) => ['exif', 'xmp', 'iptc'].filter((key) => meta[key]).map((key) => key.toUpperCase());

// Files are read into memory first: sharp keeps a file it opened by path locked on Windows, which would block
// writing the stripped image back to the same path.
export async function findPrivateMetadata(file) {
  return privateMetadata(await sharp(readFileSync(file)).metadata());
}

// Re-encodes the image in its own format without EXIF, XMP and IPTC. rotate() first applies the EXIF
// orientation, so a phone photo stays upright once that tag is gone. Animated GIF and WebP keep their frames.
// The quality settings are high, because the file was usually already compressed once.
export async function stripPrivateMetadata(file) {
  const input = readFileSync(file);
  const { format, pages = 1 } = await sharp(input).metadata();
  const image = sharp(input, { animated: pages > 1 }).rotate().keepIccProfile();
  const encoders = {
    jpeg: () => image.jpeg({ quality: 90, mozjpeg: true }),
    png: () => image.png({ compressionLevel: 9 }),
    webp: () => image.webp({ quality: 90 }),
    gif: () => image.gif(),
    heif: () => image.avif({ quality: 70 }),
    tiff: () => image.tiff(),
  };
  if (!encoders[format]) throw new Error(`${file}: cannot re-encode format "${format}"`);
  writeFileSync(file, await encoders[format]().toBuffer());
}
