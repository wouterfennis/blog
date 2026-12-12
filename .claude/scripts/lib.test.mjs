// Tests for lib.mjs. Run: npm run test:js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  diagramHash, diagramText, mermaidBlocks, parseFrontMatter, readCategories, readConfig,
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
