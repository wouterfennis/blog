// Shared helpers for the blog scripts (check-post, check-site, posts-index, optimize-images, render-diagrams, indexnow).
// Front matter and _config.yml are parsed with js-yaml's CORE schema: like Jekyll's YAML it supports
// lists, multi-line values and booleans, but dates stay strings ("2025-01-31"), which is what the checks compare.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, parse, resolve, sep } from 'node:path';
import { CORE_SCHEMA, load } from 'js-yaml';

const FENCE = '---';

/**
 * Parses YAML the way Jekyll reads it. js-yaml 5 throws on an empty document, but an empty front matter
 * block is valid in Jekyll, so that gives an empty object.
 *
 * @param {string} text The YAML source.
 * @returns {object} The parsed values.
 */
const parseYaml = (text) => (text.trim() ? load(text, { schema: CORE_SCHEMA }) ?? {} : {});

/**
 * Splits a Markdown file into front matter and body. The block ends at the first `---` after the opening
 * line (a newline before it is not part of the YAML). It is found with indexOf instead of a lazy regex,
 * which could backtrack on large files.
 *
 * @param {string} text The whole file, with LF or CRLF line endings.
 * @returns {{ fm: object, body: string, hasFrontMatter: boolean }} The front matter values and the body.
 *   `hasFrontMatter` is false when the file does not start with a `---` block; then `fm` is empty and
 *   `body` is the whole file.
 */
export function parseFrontMatter(text) {
  const normalized = text.replaceAll('\r\n', '\n');
  const start = `${FENCE}\n`.length;
  const end = normalized.startsWith(`${FENCE}\n`) ? normalized.indexOf(FENCE, start) : -1;
  if (end === -1) {
    return { fm: {}, body: normalized, hasFrontMatter: false };
  }
  const yamlEnd = end > start && normalized[end - 1] === '\n' ? end - 1 : end;
  const afterFence = end + FENCE.length;
  const bodyStart = normalized[afterFence] === '\n' ? afterFence + 1 : afterFence;
  return {
    fm: parseYaml(normalized.slice(start, yamlEnd)),
    body: normalized.slice(bodyStart),
    hasFrontMatter: true,
  };
}

/**
 * Turns a front matter value that may be one item or a list (categories, tags) into a list.
 *
 * @param {unknown} value A single value, a list, or undefined.
 * @returns {Array} The value as a list; empty for undefined or null.
 */
export const asList = (value) => [value ?? []].flat();

/**
 * Reads a Markdown file and splits it into front matter and body.
 *
 * @param {string} path Path to the file.
 * @returns {{ fm: object, body: string, hasFrontMatter: boolean }} See parseFrontMatter.
 */
export function readPost(path) {
  return parseFrontMatter(readFileSync(path, 'utf8'));
}

/**
 * Resolves a path given on the command line, but only when it stays inside `root` and has the expected
 * extension. Keeps a mistyped or crafted argument such as ../../secret.md from reading files elsewhere.
 *
 * @param {string} path The path as given.
 * @param {string} [extension] Required file extension, lowercase, such as '.md'; empty accepts any.
 * @param {string} [root] The folder the path must stay in; the working directory by default.
 * @returns {string|null} The absolute path, or null when it is outside `root` or has another extension.
 */
export function repoPath(path, extension = '', root = process.cwd()) {
  const base = resolve(root);
  const full = resolve(base, path);
  const isInside = full.startsWith(base + sep);
  const hasExtension = !extension || full.toLowerCase().endsWith(extension);
  return isInside && hasExtension ? full : null;
}

/**
 * Escapes text for use inside a regular expression.
 *
 * @param {string} text Literal text.
 * @returns {string} The text with every regex special character escaped.
 */
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/**
 * Decides what images:optimize turns an image under assets/ into. A post's `image:` (also the social preview)
 * becomes JPEG, because not every social network renders WebP previews; any other image becomes WebP.
 *
 * @param {string} file The image path relative to the repository, with forward slashes.
 * @param {string[]} texts The contents of the files that may use the image.
 * @returns {{ file: string, publicPath: string, outFile: string, jpeg: boolean }|null} The conversion,
 *   or null when the image already has the right format.
 */
export function imagePlan(file, texts) {
  const publicPath = `/${file}`;
  const frontMatterLine = new RegExp(String.raw`^image:\s*${escapeRegExp(publicPath)}\s*$`, 'm');
  const jpeg = texts.some((text) => frontMatterLine.test(text));
  const { dir, name } = parse(file);
  const outFile = join(dir, name + (jpeg ? '.jpg' : '.webp')).replaceAll('\\', '/');
  return outFile === file ? null : { file, publicPath, outFile, jpeg };
}

/**
 * Reads the site settings (url, title, ...).
 *
 * @param {string} [path] Path to the Jekyll config.
 * @returns {object} The settings.
 */
export function readConfig(path = '_config.yml') {
  return parseYaml(readFileSync(path, 'utf8'));
}

/**
 * Lists the allowed post categories: the `category:` value of each page in category/ (one page per category),
 * so adding a category page is the only place a new category has to be registered for the checks.
 *
 * @param {string} [dir] The folder with the category pages.
 * @returns {string[]} The categories, sorted.
 */
export function readCategories(dir = 'category') {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readPost(join(dir, file)).fm.category)
    .filter(Boolean)
    .sort();
}

// Mermaid diagrams are rendered to SVG ahead of the build (render-diagrams.mjs) and swapped in by
// _plugins/mermaid_diagrams.rb. Both sides find the blocks and name the files the same way: keep
// MERMAID_BLOCK, the normalisation and the hash in step with MermaidDiagrams in that plugin.
export const MERMAID_BLOCK = /^```mermaid[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm;

/**
 * Finds the source of every mermaid code block in a Markdown text.
 *
 * @param {string} markdown The Markdown text.
 * @returns {string[]} The diagram sources, with LF line endings.
 */
export function mermaidBlocks(markdown) {
  return [...markdown.matchAll(MERMAID_BLOCK)].map((match) => match[1].replaceAll('\r\n', '\n'));
}

/**
 * Names a diagram's files: the first 12 hex characters of the SHA-256 of its source.
 *
 * @param {string} source The diagram source.
 * @returns {string} The file name stem.
 */
export function diagramHash(source) {
  return createHash('sha256').update(source, 'utf8').digest('hex').slice(0, 12);
}

/**
 * Tells whether a trimmed line starts with a Mermaid keyword followed by the given character.
 *
 * @param {string} line A trimmed line.
 * @param {string} key The keyword, such as accTitle.
 * @param {string} next The character expected after the keyword and optional spaces (':' or '{').
 * @returns {boolean} True when the line starts that way.
 */
const startsWithKey = (line, key, next) => line.startsWith(key) && line.slice(key.length).trimStart().startsWith(next);

/**
 * Reads a single-line field such as `accTitle: ...`.
 *
 * @param {string[]} lines The diagram's trimmed lines.
 * @param {string} key The keyword.
 * @returns {string} The value, or '' when the field is missing.
 */
const singleLineField = (lines, key) => {
  const line = lines.find((candidate) => startsWithKey(candidate, key, ':'));
  return line ? line.slice(line.indexOf(':') + 1).trim() : '';
};

/**
 * Reads the text between the braces of an `accDescr { ... }` block, which may span lines.
 *
 * @param {string[]} lines The diagram's trimmed lines.
 * @returns {string|null} The block's text, or null when there is no block.
 */
const blockDescription = (lines) => {
  const start = lines.findIndex((line) => startsWithKey(line, 'accDescr', '{'));
  if (start < 0) {
    return null;
  }
  const rest = lines.slice(start).join(' ');
  const end = rest.indexOf('}');
  return rest.slice(rest.indexOf('{') + 1, end < 0 ? undefined : end);
};

/**
 * Reads a diagram's text alternative: accTitle, and accDescr as a single line or a { block }.
 * Parsed line by line: simpler than one regex, and free of backtracking.
 *
 * @param {string} source The diagram source.
 * @returns {{ title: string, description: string }} The title and the description with whitespace collapsed;
 *   empty strings when missing.
 */
export function diagramText(source) {
  const lines = source.split('\n').map((line) => line.trim());
  const description = blockDescription(lines) ?? singleLineField(lines, 'accDescr');
  return {
    title: singleLineField(lines, 'accTitle'),
    description: description.split(/\s+/).filter(Boolean).join(' '),
  };
}

/**
 * Lists the Markdown files in the given folders; missing folders are skipped.
 *
 * @param {string[]} dirs The folders.
 * @returns {string[]} The file paths.
 */
const markdownFiles = (dirs) => dirs
  .filter((dir) => existsSync(dir))
  .flatMap((dir) => readdirSync(dir).filter((file) => file.endsWith('.md')).map((file) => join(dir, file)));

/**
 * Finds every diagram in the Markdown files of the given folders.
 *
 * @param {string[]} dirs The folders; missing ones are skipped.
 * @returns {Map<string, { source: string, file: string }>} The diagrams keyed by hash, with the file they are in.
 */
export function findDiagrams(dirs) {
  const diagrams = new Map();
  for (const file of markdownFiles(dirs)) {
    for (const source of mermaidBlocks(readFileSync(file, 'utf8'))) {
      diagrams.set(diagramHash(source), { source, file });
    }
  }
  return diagrams;
}

export const DIAGRAM_VARIANTS = ['light', 'dark'];

/**
 * Compares the SVG files the diagrams need with the files that exist.
 *
 * @param {Iterable<string>} hashes The hashes of all diagrams.
 * @param {string[]} existingFiles The file names in the diagram folder.
 * @returns {{ wanted: string[], missing: string[], unused: string[] }} The files the diagrams need, those of
 *   them that are missing, and the existing SVG files no diagram uses.
 */
export function diagramPlan(hashes, existingFiles) {
  const wanted = [...hashes].flatMap((hash) => DIAGRAM_VARIANTS.map((variant) => `${hash}-${variant}.svg`));
  return {
    wanted,
    missing: wanted.filter((file) => !existingFiles.includes(file)),
    unused: existingFiles.filter((file) => file.endsWith('.svg') && !wanted.includes(file)),
  };
}

/**
 * Reads the <loc> URLs from a sitemap (used by indexnow.mjs).
 *
 * @param {string} xml The sitemap.xml content.
 * @returns {string[]} The URLs, trimmed.
 */
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}
