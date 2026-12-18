// Fails when an image under assets/images (or a file given as argument) still contains private metadata:
// EXIF (GPS location, device, date taken), XMP or IPTC. Runs in CI (code-quality.yml), so no such photo is published.
// Usage: npm run check:images [-- path/to/image.jpg ...]
//        npm run images:strip [-- path/to/image.jpg ...]   removes that metadata in place (all flagged images by default)
import { findPrivateMetadata, listImages, stripPrivateMetadata } from './image-metadata.mjs';

const args = process.argv.slice(2);
const strip = args.includes('--strip');
const files = args.filter((a) => a !== '--strip').map((a) => a.replaceAll('\\', '/'));

const found = [];
for (const file of files.length ? files : listImages()) {
  const kinds = await findPrivateMetadata(file);
  if (kinds.length) found.push({ file, kinds });
}

if (strip) {
  for (const { file, kinds } of found) {
    await stripPrivateMetadata(file);
    const left = await findPrivateMetadata(file);
    if (left.length) {
      console.error(`${file}: still has ${left.join(', ')} after stripping`);
      process.exitCode = 1;
    } else console.log(`${file}: removed ${kinds.join(', ')}`);
  }
  if (!found.length) console.log('No images with private metadata.');
} else if (found.length) {
  for (const { file, kinds } of found) console.error(`${file}: contains ${kinds.join(', ')} metadata`);
  console.error(`\n${found.length} image(s) with private metadata (location, device, author). Run \`npm run images:strip\` and commit the result.`);
  process.exitCode = 1;
} else console.log('OK: no private metadata in the images.');
