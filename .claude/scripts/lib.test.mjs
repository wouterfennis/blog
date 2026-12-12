// Tests for lib.mjs. Run: npm run test:js
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  asList, diagramHash, diagramPlan, diagramText, findDiagrams, imagePlan, mermaidBlocks, parseFrontMatter,
  readCategories, readConfig, repoPath, sitemapUrls,
} from './lib.mjs';

test('parses front matter like Jekyll, but keeps dates as strings', () => {
  const { fm, body, hasFrontMatter } = parseFrontMatter([
    '---',
    'title: "A: quoted title"',
    "description: 'single quoted'",
    'date: 2025-01-31',
    'tags: [c#, .net, unit tests]',
    'mermaid: true',
    'faq:',
    '  - question: Why?',
    '    answer: Because.',
    '---',
    'Body text',
  ].join('\r\n'));
  assert.equal(hasFrontMatter, true);
  assert.equal(fm.title, 'A: quoted title');
  assert.equal(fm.description, 'single quoted');
  assert.equal(fm.date, '2025-01-31');
  assert.deepEqual(fm.tags, ['c#', '.net', 'unit tests']);
  assert.equal(fm.mermaid, true);
  assert.deepEqual(fm.faq, [{ question: 'Why?', answer: 'Because.' }]);
  assert.equal(body, 'Body text');
});

test('reports a missing front matter block', () => {
  assert.deepEqual(parseFrontMatter('# Just text\n'), { fm: {}, body: '# Just text\n', hasFrontMatter: false });
});

test('accepts an empty front matter block', () => {
  assert.deepEqual(parseFrontMatter('---\n---\nBody'), { fm: {}, body: 'Body', hasFrontMatter: true });
});

test('treats an unclosed front matter block as no front matter', () => {
  assert.deepEqual(parseFrontMatter('---\ntitle: x\n'), { fm: {}, body: '---\ntitle: x\n', hasFrontMatter: false });
  assert.equal(parseFrontMatter('----\n---\n').hasFrontMatter, false);
});

test('keeps the body intact after the closing line', () => {
  const { fm, body } = parseFrontMatter('---\ntitle: x\n---\n\nFirst\n---\nSecond');
  assert.deepEqual(fm, { title: 'x' });
  assert.equal(body, '\nFirst\n---\nSecond');
});

test('accepts only paths inside the root with the expected extension', () => {
  const root = join(tmpdir(), 'repo');
  assert.equal(repoPath('_posts/a.md', '.md', root), join(root, '_posts', 'a.md'));
  assert.equal(repoPath('../secret.md', '.md', root), null);
  assert.equal(repoPath(join(tmpdir(), 'other', 'a.md'), '.md', root), null);
  assert.equal(repoPath('.', '', root), null);
  assert.equal(repoPath('_posts/a.txt', '.md', root), null);
  assert.equal(repoPath('_config.yml', '', root), join(root, '_config.yml'));
});

test('turns a single value or a list into a list', () => {
  assert.deepEqual(asList('Scrum'), ['Scrum']);
  assert.deepEqual(asList(['a', 'b']), ['a', 'b']);
  assert.deepEqual(asList(undefined), []);
});

test('plans JPEG for front matter images and WebP for the rest', () => {
  const texts = ['---\nimage: /assets/images/2026/01/cover.png\n---\n![x](/assets/images/2026/01/inline.png)'];
  assert.deepEqual(imagePlan('assets/images/2026/01/cover.png', texts), {
    file: 'assets/images/2026/01/cover.png',
    publicPath: '/assets/images/2026/01/cover.png',
    outFile: 'assets/images/2026/01/cover.jpg',
    jpeg: true,
  });
  assert.equal(imagePlan('assets/images/2026/01/inline.png', texts).outFile, 'assets/images/2026/01/inline.webp');
  // Dots in the path are literal: cover.png must not match coverXpng.
  assert.equal(imagePlan('assets/images/2026/01/coverXpng', ['image: /assets/images/2026/01/cover.png']).jpeg, false);
  assert.equal(imagePlan('assets/images/2026/01/photo.jpg', ['image: /assets/images/2026/01/photo.jpg']), null);
});

test('reads the site categories and config from the repository', () => {
  assert.deepEqual(readCategories(), ['Architecture', 'CI CD', 'Programming', 'Scrum']);
  assert.match(readConfig().url, /^https:\/\//);
});

test('finds mermaid blocks and normalises line endings', () => {
  const md = 'Intro\r\n\r\n```mermaid\r\ngraph TD\r\n  A --> B\r\n```\r\n\r\n```bash\r\necho hi\r\n```\r\n';
  assert.deepEqual(mermaidBlocks(md), ['graph TD\n  A --> B']);
  assert.deepEqual(mermaidBlocks('no diagrams here'), []);
});

test('hashes a diagram source to a stable 12-character name', () => {
  // The Ruby plugin (_plugins/mermaid_diagrams.rb) must produce the same value; see test/mermaid_diagrams_test.rb.
  assert.equal(diagramHash('graph TD\n  A --> B'), '1eba6c28fd9d');
  assert.match(diagramHash('x'), /^[0-9a-f]{12}$/);
});

test('reads accTitle and accDescr, in line and block form', () => {
  assert.deepEqual(diagramText('graph TD\n  accTitle: Flow\n  accDescr: A goes to B\n  A --> B'),
    { title: 'Flow', description: 'A goes to B' });
  assert.deepEqual(diagramText('sequenceDiagram\n  accTitle: Steps\n  accDescr {\n    First line\n    second line\n  }'),
    { title: 'Steps', description: 'First line second line' });
  assert.deepEqual(diagramText('graph TD'), { title: '', description: '' });
});

test('reads accDescr blocks that close on the same line or never close', () => {
  assert.equal(diagramText('graph TD\n  accDescr { all on one line }').description, 'all on one line');
  assert.equal(diagramText('graph TD\n  accDescr {\n  unclosed text').description, 'unclosed text');
  assert.equal(diagramText('graph TD\n  accTitleX: not a title').title, '');
});

test('finds diagrams in Markdown folders and skips missing ones', () => {
  const dir = mkdtempSync(join(tmpdir(), 'diagrams-'));
  try {
    writeFileSync(join(dir, 'post.md'), '# Post\n\n```mermaid\ngraph TD\n  A --> B\n```\n');
    writeFileSync(join(dir, 'notes.txt'), '```mermaid\ngraph LR\n```\n');
    const found = findDiagrams([dir, join(dir, 'missing')]);
    assert.deepEqual([...found.keys()], ['1eba6c28fd9d']);
    assert.equal(found.get('1eba6c28fd9d').file, join(dir, 'post.md'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plans which diagram SVGs are missing and which are unused', () => {
  const plan = diagramPlan(['aaa', 'bbb'], ['aaa-light.svg', 'aaa-dark.svg', 'bbb-light.svg', 'old-dark.svg', 'readme.txt']);
  assert.deepEqual(plan.wanted, ['aaa-light.svg', 'aaa-dark.svg', 'bbb-light.svg', 'bbb-dark.svg']);
  assert.deepEqual(plan.missing, ['bbb-dark.svg']);
  assert.deepEqual(plan.unused, ['old-dark.svg']);
});

test('reads the URLs from a sitemap', () => {
  const xml = '<urlset><url><loc>https://a.test/</loc><lastmod>x</lastmod></url><url><loc> https://a.test/b/ </loc></url></urlset>';
  assert.deepEqual(sitemapUrls(xml), ['https://a.test/', 'https://a.test/b/']);
  assert.deepEqual(sitemapUrls('<urlset/>'), []);
});
