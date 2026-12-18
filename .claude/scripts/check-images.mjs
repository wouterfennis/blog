// Fails when an image under assets/images (or a file given as argument) still contains private metadata:
// EXIF (GPS location, device, date taken), XMP or IPTC. Runs in CI (code-quality.yml), so no such photo is published.
// Usage: npm run check:images [-- path/to/image.jpg ...]
//        npm run images:strip [-- path/to/image.jpg ...]   removes that metadata in place (all flagged images by default)
// Only the command line; the logic is checkImages in image-metadata.mjs (tested).
import { checkImages, listImages } from './image-metadata.mjs';

const args = process.argv.slice(2);
const files = args.filter((arg) => arg !== '--strip').map((arg) => arg.replaceAll('\\', '/'));
process.exitCode = await checkImages(files.length ? files : listImages(), { strip: args.includes('--strip') });
