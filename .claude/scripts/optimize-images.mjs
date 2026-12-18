// Shrinks heavy PNG, JPEG and GIF images under assets/images and updates every reference to them.
// Images used as a post's or page's `image:` front matter (also the social preview) become JPEG, because not every
// social network renders WebP previews. Everything else becomes WebP: photos lossy, screenshots and drawings
// lossless when that stays reasonably small (sharp text), animated GIFs animated WebP. SVG and AVIF are skipped.
// Usage: npm run images:optimize [-- --min-kb 300 --max-width 1600] [-- path/to/image.png ...]
//        npm run images:optimize -- --min-kb 0   converts every PNG, JPEG and GIF that is not WebP yet
// Only the command line; the logic is optimizeImages in image-optimizer.mjs (tested).
import { optimizeImages } from './image-optimizer.mjs';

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
await optimizeImages({ paths: args, minKb, maxWidth });
