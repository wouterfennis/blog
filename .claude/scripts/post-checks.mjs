// The pre-publish checks behind check-post.mjs, kept apart from the command line so they can be tested.
// checkPost takes a parsed post (readPost / parseFrontMatter), its file name without extension and the
// allowed categories, and returns { findings, warnings }: findings fail the check, warnings are advice.
import { asList, diagramText, mermaidBlocks } from './lib.mjs';

const checkFrontMatter = (fm, name, allowed, add) => {
  if (fm.layout !== 'post') add('front matter: layout must be "post"');
  if (!fm.title) add('front matter: title missing');
  if (String(fm.date ?? '') !== name.slice(0, 10)) add(`front matter: date "${fm.date}" does not match filename`);

  const cats = asList(fm.categories);
  if (!cats.length) add('front matter: categories missing');
  for (const c of cats) if (!allowed.includes(c)) add(`front matter: unknown category "${c}"`);

  const tags = asList(fm.tags).map(String);
  if (tags.length < 4 || tags.length > 8) add(`front matter: ${tags.length} tags (want 4-8)`);
  for (const t of tags) if (t !== t.toLowerCase()) add(`front matter: tag "${t}" is not lowercase`);

  if (!fm.description) add('front matter: description missing');
  else if (fm.description.length > 160) add(`front matter: description is ${fm.description.length} chars (max 160)`);

  if (!fm.image) add('front matter: image missing');
};

// Walks the body line by line: code fences, the feature image and the heading outline.
// One small function per kind of line; they share the state object.
const scanBody = (body, name, fm, add, warn) => {
  const state = {
    inFence: false, fenceStart: 0, hasMermaid: false, prevLevel: 1,
    hasFeature: false, firstH2Seen: false, hasReferences: false,
  };

  const checkFence = (fence, n) => {
    if (state.inFence) {
      state.inFence = false;
      return;
    }
    state.inFence = true;
    state.fenceStart = n;
    if (!fence[1]) add(`line ${n}: code block without language`);
    if (fence[1] === 'mermaid') state.hasMermaid = true;
  };

  // The first image before the first ## heading is the feature image.
  const checkFeatureImage = (alt, src, n) => {
    state.hasFeature = true;
    if (/^(featured image|todo)\b/i.test(alt) || alt.includes(name)) add(`line ${n}: feature alt text must describe what the image shows`);
    else if (alt.length < 10) add(`line ${n}: feature alt text is too short to describe the image`);
    if (!src.includes('relative_url')) add(`line ${n}: feature image should use the relative_url filter`);
  };

  // Images in the body are WebP, AVIF or SVG (npm run images:optimize converts them). Only the front matter
  // image stays JPEG or PNG, because it is also the social preview and not every network shows WebP there;
  // the feature image is that same file, so it is not checked here.
  const checkImageFormat = (src, n) => {
    const path = src.match(/\/assets\/[^\s"')]+/)?.[0];
    if (path && /\.(png|jpe?g|gif)$/i.test(path) && path !== fm.image) {
      add(`line ${n}: use WebP, AVIF or SVG for images in the body (npm run images:optimize -- --min-kb 0 ${path.slice(1)})`);
    }
  };

  const checkImage = (img, n) => {
    const alt = img[1].trim();
    if (!alt) add(`line ${n}: image without alt text`);
    if (!state.firstH2Seen && !state.hasFeature) checkFeatureImage(alt, img[2], n);
    else checkImageFormat(img[2], n);
  };

  const checkHeading = (h, n) => {
    const level = h[1].length;
    const text = h[2].trim();
    if (level === 1) add(`line ${n}: H1 not allowed in body`);
    if (level === 2) state.firstH2Seen = true;
    if (level > state.prevLevel + 1) add(`line ${n}: heading level skipped (H${state.prevLevel} -> H${level})`);
    state.prevLevel = level;
    if (/^references$/i.test(text) && level === 2) state.hasReferences = true;
    const words = text.split(/\s+/).slice(1);
    const capped = words.filter((w) => /^[A-Z][a-z]{2,}$/.test(w));
    if (capped.length >= 2) warn(`line ${n}: heading may not be sentence-case (${capped.join(', ')}); ignore if proper nouns`);
  };

  body.split('\n').forEach((line, i) => {
    const n = i + 1;
    const fence = line.match(/^\s*```(\S*)/);
    if (fence) {
      checkFence(fence, n);
      return;
    }
    if (state.inFence) return;

    // Coach mode leaves its review in the post; HTML comments still reach the page source, so none may ship.
    if (line.includes('<!-- COACH')) add(`line ${n}: coaching comment left in the post (remove before publishing)`);

    const img = line.match(/!\[([^\]]*)\]\(([^)]*)\)/);
    if (img) checkImage(img, n);

    // One whitespace character, then the rest: the text is trimmed anyway, and `\s+(.*)` could backtrack.
    const h = line.match(/^(#{1,6})\s(.*)$/);
    if (h) checkHeading(h, n);
  });

  return state;
};

export function checkPost({ fm, body, hasFrontMatter }, name, allowed) {
  const findings = [];
  const warnings = [];
  const add = (msg) => findings.push(msg);
  const warn = (msg) => warnings.push(msg);

  if (!hasFrontMatter) add('front matter: missing');
  checkFrontMatter(fm, name, allowed, add);

  const state = scanBody(body, name, fm, add, warn);
  if (state.inFence) add(`line ${state.fenceStart}: unclosed code block`);
  if (!state.hasFeature) add('body: no feature image before first ## heading');
  if (state.hasMermaid && fm.mermaid !== true) add('front matter: body has mermaid block but mermaid: true is missing');
  if (!state.hasMermaid && fm.mermaid === true) add('front matter: mermaid: true set but body has no mermaid block');
  // The build turns diagrams into images; accTitle and accDescr become their alt text.
  mermaidBlocks(body).forEach((source, i) => {
    const { title, description } = diagramText(source);
    if (!title || !description) add(`diagram ${i + 1}: add accTitle and accDescr (the image's text alternative)`);
  });
  if (!state.hasReferences && !asList(fm.categories).includes('Scrum')) add('body: no "## References" section (required for non-Scrum posts)');

  const first = body.split('\n').find((l) => l.trim());
  if (first && /^(in this (post|article)|this (post|article))\b/i.test(first.trim())) add('opening: starts with "In this post..." style phrasing');

  return { findings, warnings };
}
