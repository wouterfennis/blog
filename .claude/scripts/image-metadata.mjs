// Finds and removes private metadata in images: EXIF (GPS location, camera or phone model, date taken),
// XMP (editing software, author) and IPTC (captions, keywords, author). Colour profiles (ICC) stay, because
// dropping them can change how a photo's colours look, and they say nothing about where or by whom it was taken.
// Used by check-images.mjs (npm run check:images and npm run images:strip), which only passes the command line to
// checkImages; tested in image-metadata.test.mjs.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export const IMAGE_FILE = /\.(jpe?g|png|webp|gif|avif|tiff?)$/i;
const PRIVATE_BLOCKS = ['exif', 'xmp', 'iptc'];

/**
 * Lists all raster images under a folder (SVG has no EXIF and is checked by the diagram scripts).
 *
 * @param {string} [dir] The folder to search.
 * @returns {string[]} The image paths, with forward slashes.
 */
export function listImages(dir = 'assets/images') {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return listImages(path);
    }
    return IMAGE_FILE.test(name) ? [path.replaceAll('\\', '/')] : [];
  });
}

/**
 * Names the private metadata blocks in a sharp metadata object.
 *
 * @param {object} meta The result of sharp's metadata().
 * @returns {string[]} 'EXIF', 'XMP' and/or 'IPTC', in that order; empty when the image is clean.
 */
export const privateMetadata = (meta) => PRIVATE_BLOCKS.filter((key) => meta[key]).map((key) => key.toUpperCase());

/**
 * Reads an image and names the private metadata in it. The file is read into memory first: sharp keeps a
 * file it opened by path locked on Windows, which would block writing the stripped image back to the same path.
 *
 * @param {string} file Path to the image.
 * @returns {Promise<string[]>} See privateMetadata.
 */
export async function findPrivateMetadata(file) {
  return privateMetadata(await sharp(readFileSync(file)).metadata());
}

/**
 * Re-encodes an image in its own format without EXIF, XMP and IPTC. rotate() first applies the EXIF
 * orientation, so a phone photo stays upright once that tag is gone. Animated GIF and WebP keep their frames.
 * The quality settings are high, because the file was usually already compressed once.
 *
 * @param {string} file Path to the image; it is overwritten.
 * @returns {Promise<void>} Resolves when the file is written.
 * @throws {Error} When sharp cannot write the image's format.
 */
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
  if (!encoders[format]) {
    throw new Error(`${file}: cannot re-encode format "${format}"`);
  }
  writeFileSync(file, await encoders[format]().toBuffer());
}

/**
 * Finds the images that contain private metadata. They are read one at a time to keep memory low.
 *
 * @param {string[]} files Paths to the images.
 * @returns {Promise<{ file: string, kinds: string[] }[]>} Each image with metadata, and what it contains.
 */
const findAll = async (files) => {
  const found = [];
  for (const file of files) {
    const kinds = await findPrivateMetadata(file);
    if (kinds.length) {
      found.push({ file, kinds });
    }
  }
  return found;
};

/**
 * Strips the images and verifies that nothing private is left.
 *
 * @param {{ file: string, kinds: string[] }[]} found The images with metadata.
 * @param {(message: string) => void} log Receives progress.
 * @param {(message: string) => void} error Receives failures.
 * @returns {Promise<number>} 0 when every image is clean afterwards, 1 otherwise.
 */
const stripAll = async (found, log, error) => {
  let exitCode = 0;
  for (const { file, kinds } of found) {
    await stripPrivateMetadata(file);
    const left = await findPrivateMetadata(file);
    if (left.length) {
      error(`${file}: still has ${left.join(', ')} after stripping`);
      exitCode = 1;
    } else {
      log(`${file}: removed ${kinds.join(', ')}`);
    }
  }
  return exitCode;
};

/**
 * Runs the whole check (or, with strip, the fix) for a list of image files. Messages go to log and error,
 * so the tests can collect them instead of printing.
 *
 * @param {string[]} files Paths to the images.
 * @param {object} [options] How to run.
 * @param {boolean} [options.strip] Remove the metadata instead of only reporting it.
 * @param {(message: string) => void} [options.log] Receives normal output.
 * @param {(message: string) => void} [options.error] Receives problems.
 * @returns {Promise<number>} The exit code: 0 when clean (or cleaned), 1 otherwise.
 */
export async function checkImages(files, { strip = false, log = console.log, error = console.error } = {}) {
  const found = await findAll(files);
  if (!found.length) {
    log(strip ? 'No images with private metadata.' : 'OK: no private metadata in the images.');
    return 0;
  }
  if (strip) {
    return stripAll(found, log, error);
  }
  found.forEach(({ file, kinds }) => error(`${file}: contains ${kinds.join(', ')} metadata`));
  error(`\n${found.length} image(s) with private metadata (location, device, author). Run \`npm run images:strip\` and commit the result.`);
  return 1;
}
