// Shrinks heavy PNG, JPEG and GIF images under assets/images and updates every reference to them.
// Images used as a post's or page's `image:` front matter (also the social preview) become JPEG, because not every
// social network renders WebP previews. Everything else becomes WebP: photos lossy, screenshots and drawings
// lossless when that stays reasonably small (sharp text), animated GIFs animated WebP. SVG and AVIF are skipped.
// Usage: npm run images:optimize [-- --min-kb 300 --max-width 1600] [-- path/to/image.png ...]
//        npm run images:optimize -- --min-kb 0   converts every PNG, JPEG and GIF that is not WebP yet
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { imagePlan } from './lib.mjs';

// A PNG is usually a screenshot or drawing: lossless WebP keeps its text sharp, unless that comes out more
// than this many times the size of the lossy version (then it is a photo saved as PNG).
const LOSSLESS_LIMIT = 2;
// Every folder that can hold a file pointing to an image; '.' stands for the root pages and _config.yml
// (default_image, the social preview of pages without their own image).
const TEXT_DIRS = ['_posts', '_projects', '_layouts', '_includes', '_data', '.'];

const args = process.argv.slice(2);

/**
 * Takes a numeric option such as `--min-kb 300` out of the arguments, so only image paths are left.
 *
 * @param {string} name The option name.
 * @param {number} fallback The value when the option is not given.
 * @returns {number} The option's value.
 */
const takeOption = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? Number(args.splice(index, 2)[1]) : fallback;
};
const minKb = takeOption('--min-kb', 300);
const maxWidth = takeOption('--max-width', 1600);

/**
 * Lists every file under a folder.
 *
 * @param {string} dir The folder to search.
 * @returns {string[]} The file paths, with forward slashes.
 */
const listFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? listFiles(path) : [path.replaceAll('\\', '/')];
});

/**
 * Tells whether an image is the fallback of a <picture>: it has a .webp or .avif file of the same name next
 * to it (the home page banners in _layouts/home.html). Converting it would break that pattern.
 *
 * @param {string} path Path to the image.
 * @returns {boolean} True when a modern version already exists.
 */
const hasModernSibling = (path) => ['.webp', '.avif'].some((ext) => existsSync(path.replace(/\.[^.]+$/, ext)));

/**
 * Tells whether an image should be converted: a PNG, JPEG or GIF of at least --min-kb that is not the
 * fallback of a <picture> (those are reported and skipped).
 *
 * @param {string} path Path to the image.
 * @returns {boolean} True when it should be converted.
 */
const isCandidate = (path) => {
  if (!/\.(png|jpe?g|gif)$/i.test(path) || statSync(path).size < minKb * 1024) {
    return false;
  }
  if (hasModernSibling(path)) {
    console.log(`${path}: skipped, it is the fallback of a .webp/.avif version`);
    return false;
  }
  return true;
};

/**
 * Lists the files that may refer to an image: Markdown, HTML and YAML in TEXT_DIRS.
 *
 * @returns {string[]} The file paths.
 */
const listTextFiles = () => TEXT_DIRS.flatMap((dir) => (dir === '.'
  ? readdirSync('.').filter((name) => name.endsWith('.md') || name === '_config.yml')
  : listFiles(dir).filter((name) => /\.(md|html|ya?ml)$/.test(name))));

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
 * @returns {Promise<void>} Resolves when the new file is written.
 */
const convert = async ({ file, outFile, jpeg }) => {
  const input = readFileSync(file);
  const { pages = 1 } = await sharp(input).metadata();
  /**
   * Creates a fresh pipeline for the image: rotated upright and no wider than --max-width.
   *
   * @returns {import('sharp').Sharp} The pipeline.
   */
  const base = () => sharp(input, { animated: pages > 1 }).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  const output = jpeg
    ? await base().flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
    : await encodeWebp(base, file, pages);
  writeFileSync(outFile, output);
};

/**
 * Points every reference to the old image at the new one.
 *
 * @param {string[]} textFiles The files that may refer to images.
 * @param {string} publicPath The old image's site path.
 * @param {string} outFile The new image's path relative to the repository.
 * @returns {number} How many files were changed.
 */
const updateReferences = (textFiles, publicPath, outFile) => {
  let touched = 0;
  for (const textFile of textFiles) {
    const text = readFileSync(textFile, 'utf8');
    if (text.includes(publicPath)) {
      writeFileSync(textFile, text.replaceAll(publicPath, `/${outFile}`));
      touched += 1;
    }
  }
  return touched;
};

const candidates = (args.length ? args : listFiles('assets/images'))
  .map((path) => path.replaceAll('\\', '/'))
  .filter(isCandidate);
const textFiles = listTextFiles();
// JPEG for front matter images, WebP for the rest (see imagePlan in lib.mjs).
const texts = textFiles.map((textFile) => readFileSync(textFile, 'utf8'));
const plan = candidates.map((file) => imagePlan(file, texts)).filter(Boolean);

// Conversions run in parallel (sharp queues them on its own thread pool); the references are
// rewritten one image at a time afterwards, because several images can share a text file.
await Promise.all(plan.map(convert));

for (const { file, publicPath, outFile } of plan) {
  const before = statSync(file).size;
  const after = statSync(outFile).size;
  const touched = updateReferences(textFiles, publicPath, outFile);
  unlinkSync(file);
  console.log(`${file} -> ${outFile}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB, ${touched} file(s) updated`);
}

if (!candidates.length) {
  console.log(`No PNG, JPEG or GIF of ${minKb} KB or more.`);
}
