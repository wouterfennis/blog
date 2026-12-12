// Tests for lib.mjs. Run: npm run test:js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFrontMatter, readCategories, readConfig } from './lib.mjs';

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

test('reads the site categories and config from the repository', () => {
  assert.deepEqual(readCategories(), ['Architecture', 'CI CD', 'Programming', 'Scrum']);
  assert.match(readConfig().url, /^https:\/\//);
});
