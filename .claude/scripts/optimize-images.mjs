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

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args.splice(i, 2)[1]) : fallback;
};
const minKb = opt('--min-kb', 300);
const maxWidth = opt('--max-width', 1600);

const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p.replaceAll('\\', '/'));
  }
  return out;
};

// An image with a .webp or .avif file of the same name next to it is the fallback of a <picture> (the home page
// banners in _layouts/home.html): converting it would break that pattern, so it is skipped.
const hasModernSibling = (p) => ['.webp', '.avif'].some((ext) => existsSync(p.replace(/\.[^.]+$/, ext)));
const candidates = (args.length ? args : walk('assets/images'))
  .map((p) => p.replaceAll('\\', '/'))
  .filter((p) => /\.(png|jpe?g|gif)$/i.test(p) && statSync(p).size >= minKb * 1024)
  .filter((p) => !hasModernSibling(p) || console.log(`${p}: skipped, it is the fallback of a .webp/.avif version`));

// Every file that can point to an image: posts, projects, layouts, includes, data, root pages and _config.yml
// (default_image, the social preview of pages without their own image).
const textFiles = ['_posts', '_projects', '_layouts', '_includes', '_data', '.']
  .flatMap((d) => (d === '.'
    ? readdirSync('.').filter((f) => f.endsWith('.md') || f === '_config.yml')
    : walk(d).filter((f) => /\.(md|html|ya?ml)$/.test(f))));

// JPEG for front matter images, WebP for the rest (see imagePlan in lib.mjs).
const texts = textFiles.map((t) => readFileSync(t, 'utf8'));
const plan = candidates.map((file) => imagePlan(file, texts)).filter(Boolean);

// A PNG is usually a screenshot or drawing: lossless WebP keeps its text sharp, unless that comes out more
// than twice the size of the lossy version (then it is a photo saved as PNG). Files are read into memory,
// because sharp keeps a file opened by path locked on Windows, which would block deleting the original.
// sharp writes no EXIF, XMP or IPTC unless asked, so the converted file carries no location or device
// (check:images verifies this in CI); rotate() applies the EXIF orientation before that tag is dropped.
const LOSSLESS_LIMIT = 2;
const convert = async ({ file, outFile, jpeg }) => {
  const input = readFileSync(file);
  const { pages = 1 } = await sharp(input).metadata();
  const base = () => sharp(input, { animated: pages > 1 }).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  let output;
  if (jpeg) output = await base().flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  else if (pages > 1) output = await base().webp({ quality: 80, effort: 6 }).toBuffer();
  else {
    const lossy = await base().webp({ quality: 80 }).toBuffer();
    const lossless = /\.png$/i.test(file) ? await base().webp({ lossless: true, effort: 6 }).toBuffer() : null;
    output = lossless && lossless.length <= lossy.length * LOSSLESS_LIMIT ? lossless : lossy;
  }
  writeFileSync(outFile, output);
};

// Conversions run in parallel (sharp queues them on its own thread pool); the references are
// rewritten one image at a time afterwards, because several images can share a text file.
await Promise.all(plan.map(convert));

for (const { file, publicPath, outFile } of plan) {
  const before = statSync(file).size;
  const after = statSync(outFile).size;

  let touched = 0;
  for (const t of textFiles) {
    const text = readFileSync(t, 'utf8');
    if (!text.includes(publicPath)) continue;
    writeFileSync(t, text.replaceAll(publicPath, `/${outFile}`));
    touched += 1;
  }
  unlinkSync(file);
  console.log(`${file} -> ${outFile}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB, ${touched} file(s) updated`);
}

if (!candidates.length) console.log(`No PNG, JPEG or GIF of ${minKb} KB or more.`);
