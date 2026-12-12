// Deterministic pre-publish checks for one post. Prints only findings.
// Usage: npm run check:post -- _posts/YYYY-MM-DD-slug.md   (exit 1 when findings exist)
import { basename } from 'node:path';
import {
  diagramText, mermaidBlocks, readCategories, readPost, repoPath,
} from './lib.mjs';

const arg = process.argv[2];
if (!arg) {
  console.error('Usage: npm run check:post -- <path-to-post>');
  process.exit(2);
}
// The path comes from the command line (often typed by an agent): only Markdown files inside the repository.
const path = repoPath(arg, '.md');
if (!path) {
  console.error(`${arg}: not a Markdown file inside this repository`);
  process.exit(2);
}

const { fm, body, hasFrontMatter } = readPost(path);
const name = basename(path).replace(/\.md$/, '');
const findings = [];
const warnings = [];
const add = (msg) => findings.push(msg);
const warn = (msg) => warnings.push(msg);

if (!hasFrontMatter) add('front matter: missing');
if (fm.layout !== 'post') add('front matter: layout must be "post"');
if (!fm.title) add('front matter: title missing');
if (String(fm.date ?? '') !== name.slice(0, 10)) add(`front matter: date "${fm.date}" does not match filename`);

// Allowed categories come from the category/ pages, so they cannot drift from the site.
const allowed = readCategories();
const cats = [fm.categories ?? []].flat();
if (!cats.length) add('front matter: categories missing');
for (const c of cats) if (!allowed.includes(c)) add(`front matter: unknown category "${c}"`);

const tags = [fm.tags ?? []].flat().map(String);
if (tags.length < 4 || tags.length > 8) add(`front matter: ${tags.length} tags (want 4-8)`);
for (const t of tags) if (t !== t.toLowerCase()) add(`front matter: tag "${t}" is not lowercase`);

if (!fm.description) add('front matter: description missing');
else if (fm.description.length > 160) add(`front matter: description is ${fm.description.length} chars (max 160)`);

if (!fm.image) add('front matter: image missing');

const lines = body.split('\n');
let inFence = false;
let fenceStart = 0;
let hasMermaid = false;
let prevLevel = 1;
let hasFeature = false;
let firstH2Seen = false;
let hasReferences = false;

// One check per kind of line, so each stays small; they share the state above.
const checkFence = (fence, n) => {
  if (inFence) {
    inFence = false;
    return;
  }
  inFence = true;
  fenceStart = n;
  if (!fence[1]) add(`line ${n}: code block without language`);
  if (fence[1] === 'mermaid') hasMermaid = true;
};

// The first image before the first ## heading is the feature image.
const checkFeatureImage = (alt, src, n) => {
  hasFeature = true;
  if (/^(featured image|todo)\b/i.test(alt) || alt.includes(name)) add(`line ${n}: feature alt text must describe what the image shows`);
  else if (alt.length < 10) add(`line ${n}: feature alt text is too short to describe the image`);
  if (!src.includes('relative_url')) add(`line ${n}: feature image should use the relative_url filter`);
};

const checkImage = (img, n) => {
  const alt = img[1].trim();
  if (!alt) add(`line ${n}: image without alt text`);
  if (!firstH2Seen && !hasFeature) checkFeatureImage(alt, img[2], n);
};

const checkHeading = (h, n) => {
  const level = h[1].length;
  const text = h[2].trim();
  if (level === 1) add(`line ${n}: H1 not allowed in body`);
  if (level === 2) firstH2Seen = true;
  if (level > prevLevel + 1) add(`line ${n}: heading level skipped (H${prevLevel} -> H${level})`);
  prevLevel = level;
  if (/^references$/i.test(text) && level === 2) hasReferences = true;
  const words = text.split(/\s+/).slice(1);
  const capped = words.filter((w) => /^[A-Z][a-z]{2,}$/.test(w));
  if (capped.length >= 2) warn(`line ${n}: heading may not be sentence-case (${capped.join(', ')}); ignore if proper nouns`);
};

lines.forEach((line, i) => {
  const n = i + 1;
  const fence = line.match(/^\s*```(\S*)/);
  if (fence) {
    checkFence(fence, n);
    return;
  }
  if (inFence) return;

  const img = line.match(/!\[([^\]]*)\]\(([^)]*)\)/);
  if (img) checkImage(img, n);

  // One whitespace character, then the rest: the text is trimmed anyway, and `\s+(.*)` could backtrack.
  const h = line.match(/^(#{1,6})\s(.*)$/);
  if (h) checkHeading(h, n);
});

if (inFence) add(`line ${fenceStart}: unclosed code block`);
if (!hasFeature) add('body: no feature image before first ## heading');
if (hasMermaid && fm.mermaid !== true) add('front matter: body has mermaid block but mermaid: true is missing');
if (!hasMermaid && fm.mermaid === true) add('front matter: mermaid: true set but body has no mermaid block');
// The build turns diagrams into images; accTitle and accDescr become their alt text.
mermaidBlocks(body).forEach((source, i) => {
  const { title, description } = diagramText(source);
  if (!title || !description) add(`diagram ${i + 1}: add accTitle and accDescr (the image's text alternative)`);
});
if (!hasReferences && !cats.includes('Scrum')) add('body: no "## References" section (required for non-Scrum posts)');

const first = body.split('\n').find((l) => l.trim());
if (first && /^(in this (post|article)|this (post|article))\b/i.test(first.trim())) add('opening: starts with "In this post..." style phrasing');

if (findings.length) {
  console.log(`${arg}: ${findings.length} finding(s)`);
  findings.forEach((f) => console.log(`- ${f}`));
}
// Warnings never change the exit code: the heading heuristic cannot tell proper nouns from capitalisation mistakes.
warnings.forEach((w) => console.log(`${arg}: warning: ${w}`));
if (findings.length) process.exit(1);
if (!warnings.length) console.log(`${arg}: OK`);
