// Shared helpers for the blog scripts (check-post, check-site, posts-index, optimize-images, render-diagrams, indexnow).
// Front matter and _config.yml are parsed with js-yaml's CORE schema: like Jekyll's YAML it supports
// lists, multi-line values and booleans, but dates stay strings ("2025-01-31"), which is what the checks compare.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, parse, resolve, sep } from 'node:path';
import { CORE_SCHEMA, load } from 'js-yaml';

// js-yaml 5 throws on an empty document; an empty front matter block is valid in Jekyll.
const parseYaml = (text) => (text.trim() ? load(text, { schema: CORE_SCHEMA }) ?? {} : {});

// Splits a Markdown file into front matter (object) and body. `hasFrontMatter` is false when the
// file does not start with a `---` block; then `fm` is empty and `body` is the whole file.
// The block ends at the first `---` after the opening line (a newline before it is not part of the YAML).
// Found with indexOf instead of a lazy regex, which could backtrack on large files.
export function parseFrontMatter(text) {
  const normalized = text.replaceAll('\r\n', '\n');
  const start = '---\n'.length;
  const end = normalized.startsWith('---\n') ? normalized.indexOf('---', start) : -1;
  if (end === -1) return { fm: {}, body: normalized, hasFrontMatter: false };
  const yamlEnd = end > start && normalized[end - 1] === '\n' ? end - 1 : end;
  let bodyStart = end + '---'.length;
  if (normalized[bodyStart] === '\n') bodyStart += 1;
  return {
    fm: parseYaml(normalized.slice(start, yamlEnd)),
    body: normalized.slice(bodyStart),
    hasFrontMatter: true,
  };
}

// A front matter value that may be one item or a list (categories, tags), always as a list.
export const asList = (value) => [value ?? []].flat();

export function readPost(path) {
  return parseFrontMatter(readFileSync(path, 'utf8'));
}

// Resolves a path given on the command line and returns it only when it stays inside `root`
// (the repository, by default the working directory) and has the expected extension; otherwise null.
// Keeps a mistyped or crafted argument such as ../../secret.md from reading files elsewhere.
export function repoPath(path, extension = '', root = process.cwd()) {
  const base = resolve(root);
  const full = resolve(base, path);
  if (!full.startsWith(base + sep)) return null;
  if (extension && !full.toLowerCase().endsWith(extension)) return null;
  return full;
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

// For images:optimize: what an image under assets/ becomes. A post's `image:` (also the social preview)
// becomes JPEG, because not every social network renders WebP previews; any other image becomes WebP.
// `texts` are the contents of the files that may use it. Returns null when the image already has that format.
export function imagePlan(file, texts) {
  const publicPath = `/${file}`;
  const frontMatterLine = new RegExp(String.raw`^image:\s*${escapeRegExp(publicPath)}\s*$`, 'm');
  const jpeg = texts.some((text) => frontMatterLine.test(text));
  const { dir, name } = parse(file);
  const outFile = join(dir, name + (jpeg ? '.jpg' : '.webp')).replaceAll('\\', '/');
  return outFile === file ? null : { file, publicPath, outFile, jpeg };
}

// Site settings from _config.yml (url, title, ...).
export function readConfig(path = '_config.yml') {
  return parseYaml(readFileSync(path, 'utf8'));
}

// The allowed post categories: the `category:` value of each page in category/ (one page per category),
// so adding a category page is the only place a new category has to be registered for the checks.
export function readCategories(dir = 'category') {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => readPost(join(dir, f)).fm.category)
    .filter(Boolean)
    .sort();
}

// Mermaid diagrams are rendered to SVG ahead of the build (render-diagrams.mjs) and swapped in by
// _plugins/mermaid_diagrams.rb. Both sides find the blocks and name the files the same way: keep
// MERMAID_BLOCK, the normalisation and the hash in step with MermaidDiagrams in that plugin.
export const MERMAID_BLOCK = /^```mermaid[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm;

// Returns the source of every ```mermaid block, with LF line endings.
export function mermaidBlocks(markdown) {
  return [...markdown.matchAll(MERMAID_BLOCK)].map((m) => m[1].replaceAll('\r\n', '\n'));
}

// File name stem for a diagram: the first 12 hex characters of the SHA-256 of its source.
export function diagramHash(source) {
  return createHash('sha256').update(source, 'utf8').digest('hex').slice(0, 12);
}

// accTitle and accDescr (single line or { block }) give the diagram its text alternative.
// Parsed line by line: simpler than one regex, and free of backtracking.
export function diagramText(source) {
  const lines = source.split('\n').map((l) => l.trim());
  const field = (key) => {
    const line = lines.find((l) => l.startsWith(key) && l.slice(key.length).trimStart().startsWith(':'));
    return line ? line.slice(line.indexOf(':') + 1).trim() : '';
  };
  const start = lines.findIndex((l) => l.startsWith('accDescr') && l.slice(8).trimStart().startsWith('{'));
  let description = field('accDescr');
  if (start >= 0) {
    const rest = lines.slice(start).join(' ');
    const end = rest.indexOf('}');
    description = rest.slice(rest.indexOf('{') + 1, end < 0 ? undefined : end);
  }
  return { title: field('accTitle'), description: description.split(/\s+/).filter(Boolean).join(' ') };
}

// Every diagram in the Markdown files of `dirs` (missing folders are skipped), keyed by hash.
export function findDiagrams(dirs) {
  const diagrams = new Map();
  for (const dir of dirs.filter((d) => existsSync(d))) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      for (const source of mermaidBlocks(readFileSync(join(dir, file), 'utf8'))) {
        diagrams.set(diagramHash(source), { source, file: join(dir, file) });
      }
    }
  }
  return diagrams;
}

export const DIAGRAM_VARIANTS = ['light', 'dark'];

// Which SVG files the diagrams need, which of those are missing and which existing ones no diagram uses.
export function diagramPlan(hashes, existingFiles) {
  const wanted = [...hashes].flatMap((h) => DIAGRAM_VARIANTS.map((v) => `${h}-${v}.svg`));
  return {
    wanted,
    missing: wanted.filter((f) => !existingFiles.includes(f)),
    unused: existingFiles.filter((f) => f.endsWith('.svg') && !wanted.includes(f)),
  };
}

// The <loc> URLs in a sitemap.xml (used by indexnow.mjs).
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}
