// Converts heavy images to WebP or JPEG and points every reference at the new file: the logic behind
// optimize-images.mjs (npm run images:optimize), which only passes the command line to optimizeImages.
// Tested in image-optimizer.test.mjs. What an image becomes is decided by imagePlan in lib.mjs: a post's or
// page's `image:` (also the social preview) becomes JPEG, everything else WebP.
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { imagePlan } from './lib.mjs';

// A PNG is usually a screenshot or drawing: lossless WebP keeps its text sharp, unless that comes out more
// than this many times the size of the lossy version (then it is a photo saved as PNG).
export const LOSSLESS_LIMIT = 2;
// Every folder that can hold a file pointing to an image; '.' stands for the root pages and _config.yml
// (default_image, the social preview of pages without their own image).
const TEXT_DIRS = ['_posts', '_projects', '_layouts', '_includes', '_data', '.'];
const CONVERTIBLE = /\.(png|jpe?g|gif)$/i;
const KB = 1024;

/**
 * Lists every file under a folder.
 *
 * @param {string} dir The folder to search.
 * @returns {string[]} The file paths, with forward slashes.
 */
export function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path.replaceAll('\\', '/')];
  });
}

/**
 * Tells whether an image is the fallback of a <picture>: it has a .webp or .avif file of the same name next
 * to it (the home page banners in _layouts/home.html). Converting it would break that pattern.
 *
 * @param {string} path Path to the image.
 * @returns {boolean} True when a modern version already exists.
 */
export const hasModernSibling = (path) => ['.webp', '.avif'].some((ext) => existsSync(path.replace(/\.[^.]+$/, ext)));

/**
 * Tells whether an image should be converted: a PNG, JPEG or GIF of at least minKb that is not the fallback
 * of a <picture> (those are reported and skipped).
 *
 * @param {string} path Path to the image.
 * @param {number} minKb The smallest size worth converting, in KB.
 * @param {(message: string) => void} log Receives the reason an image is skipped.
 * @returns {boolean} True when it should be converted.
 */
export function isCandidate(path, minKb, log) {
  if (!CONVERTIBLE.test(path) || statSync(path).size < minKb * KB) {
    return false;
  }
  if (hasModernSibling(path)) {
    log(`${path}: skipped, it is the fallback of a .webp/.avif version`);
    return false;
  }
  return true;
}

/**
 * Lists the files that may refer to an image: Markdown, HTML and YAML in the content folders, and the
 * Markdown pages and _config.yml in the root. Missing folders are skipped.
 *
 * @returns {string[]} The file paths, relative to the working directory.
 */
export function listTextFiles() {
  return TEXT_DIRS.filter((dir) => existsSync(dir)).flatMap((dir) => (dir === '.'
    ? readdirSync('.').filter((name) => name.endsWith('.md') || name === '_config.yml')
    : listFiles(dir).filter((name) => /\.(md|html|ya?ml)$/.test(name))));
}

/**
 * Encodes an image as WebP: animated for animations; otherwise lossless for a PNG when that stays within
 * LOSSLESS_LIMIT times the lossy size, else lossy.
 *
 * @param {() => import('sharp').Sharp} base Creates the resized, rotated pipeline.
 * @param {string} file The original path; its extension tells whether it was a PNG.
 * @param {number} pages The number of frames.
 * @returns {Promise<Buffer>} The encoded image.
 */
const encodeWebp = async (base, file, pages) => {
  if (pages > 1) {
    return base().webp({ quality: 80, effort: 6 }).toBuffer();
  }
  const lossy = await base().webp({ quality: 80 }).toBuffer();
  if (!/\.png$/i.test(file)) {
    return lossy;
  }
  const lossless = await base().webp({ lossless: true, effort: 6 }).toBuffer();
  return lossless.length <= lossy.length * LOSSLESS_LIMIT ? lossless : lossy;
};

/**
 * Converts one image and writes the result next to it. The file is read into memory, because sharp keeps a
 * file opened by path locked on Windows, which would block deleting the original. sharp writes no EXIF, XMP or
 * IPTC unless asked, so the converted file carries no location or device (check:images verifies this in CI);
 * rotate() applies the EXIF orientation before that tag is dropped.
 *
 * @param {{ file: string, outFile: string, jpeg: boolean }} step The conversion from imagePlan.
 * @param {number} maxWidth The widest the result may be, in pixels; smaller images are not enlarged.
 * @returns {Promise<void>} Resolves when the new file is written.
 */
export async function convert({ file, outFile, jpeg }, maxWidth) {
  const input = readFileSync(file);
  const { pages = 1 } = await sharp(input).metadata();
  /**
   * Creates a fresh pipeline for the image: rotated upright and no wider than maxWidth.
   *
   * @returns {import('sharp').Sharp} The pipeline.
   */
  const base = () => sharp(input, { animated: pages > 1 }).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  const output = jpeg
    ? await base().flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
    : await encodeWebp(base, file, pages);
  writeFileSync(outFile, output);
}

/**
 * Points every reference to the old image at the new one.
 *
 * @param {string[]} textFiles The files that may refer to images.
 * @param {string} publicPath The old image's site path.
 * @param {string} outFile The new image's path relative to the repository.
 * @returns {number} How many files were changed.
 */
export function updateReferences(textFiles, publicPath, outFile) {
  let touched = 0;
  for (const textFile of textFiles) {
    const text = readFileSync(textFile, 'utf8');
    if (text.includes(publicPath)) {
      writeFileSync(textFile, text.replaceAll(publicPath, `/${outFile}`));
      touched += 1;
    }
  }
  return touched;
}

/**
 * Converts the heavy images, updates the references and deletes the originals. Paths are relative to the
 * working directory, which must be the repository root. Conversions run in parallel (sharp queues them on its
 * own thread pool); the references are rewritten one image at a time afterwards, because several images can
 * share a text file.
 *
 * @param {object} [options] What to convert.
 * @param {string[]} [options.paths] Images to consider; every file under assets/images when empty.
 * @param {number} [options.minKb] The smallest size worth converting, in KB.
 * @param {number} [options.maxWidth] The widest a result may be, in pixels.
 * @param {(message: string) => void} [options.log] Receives the progress lines.
 * @returns {Promise<number>} How many images were converted.
 */
export async function optimizeImages({ paths = [], minKb = 300, maxWidth = 1600, log = console.log } = {}) {
  const candidates = (paths.length ? paths : listFiles('assets/images'))
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => isCandidate(path, minKb, log));
  if (!candidates.length) {
    log(`No PNG, JPEG or GIF of ${minKb} KB or more.`);
    return 0;
  }
  const textFiles = listTextFiles();
  const texts = textFiles.map((textFile) => readFileSync(textFile, 'utf8'));
  const plan = candidates.map((file) => imagePlan(file, texts)).filter(Boolean);

  await Promise.all(plan.map((step) => convert(step, maxWidth)));
  for (const { file, publicPath, outFile } of plan) {
    const before = statSync(file).size;
    const after = statSync(outFile).size;
    const touched = updateReferences(textFiles, publicPath, outFile);
    unlinkSync(file);
    log(`${file} -> ${outFile}: ${Math.round(before / KB)} KB -> ${Math.round(after / KB)} KB, ${touched} file(s) updated`);
  }
  return plan.length;
}
