// Shared helpers for the blog scripts (check-post, check-site, posts-index).
// Front matter and _config.yml are parsed with js-yaml's CORE schema: like Jekyll's YAML it supports
// lists, multi-line values and booleans, but dates stay strings ("2025-01-31"), which is what the checks compare.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CORE_SCHEMA, load } from 'js-yaml';

// js-yaml 5 throws on an empty document; an empty front matter block is valid in Jekyll.
const parseYaml = (text) => (text.trim() ? load(text, { schema: CORE_SCHEMA }) ?? {} : {});

// Splits a Markdown file into front matter (object) and body. `hasFrontMatter` is false when the
// file does not start with a `---` block; then `fm` is empty and `body` is the whole file.
export function parseFrontMatter(text) {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n?---\n?([\s\S]*)$/);
  if (!match) return { fm: {}, body: normalized, hasFrontMatter: false };
  return { fm: parseYaml(match[1]), body: match[2], hasFrontMatter: true };
}

export function readPost(path) {
  return parseFrontMatter(readFileSync(path, 'utf8'));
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
