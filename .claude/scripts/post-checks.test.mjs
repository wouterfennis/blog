// Tests for post-checks.mjs (the checks behind npm run check:post). Run: npm run test:js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFrontMatter } from './lib.mjs';
import { checkPost } from './post-checks.mjs';

const NAME = '2026-01-15-a-good-post';
const ALLOWED = ['Architecture', 'CI CD', 'Programming', 'Scrum'];

const FRONT_MATTER = [
  '---',
  'layout: post',
  'title: "A good post"',
  'date: 2026-01-15',
  'categories: [Programming]',
  'image: /assets/images/2026/01/a.jpg',
  'description: "A short description."',
  'tags: [one, two, three, four]',
  '---',
];
const BODY = [
  'Readers learn something useful here.',
  '',
  '![A laptop showing a passing build]({{ "/assets/images/2026/01/a.jpg" | relative_url }})',
  '',
  '## First part',
  '',
  '```csharp',
  'var x = 1;',
  '```',
  '',
  '## References',
];

const check = (frontMatter, body, name = NAME) => checkPost(parseFrontMatter([...frontMatter, ...body].join('\n')), name, ALLOWED);
const withField = (line) => [...FRONT_MATTER.slice(0, -1), line, '---'];
const without = (key) => FRONT_MATTER.filter((l) => !l.startsWith(`${key}:`));

test('a complete post has no findings or warnings', () => {
  assert.deepEqual(check(FRONT_MATTER, BODY), { findings: [], warnings: [] });
});

test('reports missing and invalid front matter', () => {
  const fm = [
    '---', 'layout: page', 'date: 2026-01-16', 'categories: Cooking', 'tags: [One, two]',
    `description: "${'x'.repeat(161)}"`, '---',
  ];
  const { findings } = check(fm, BODY);
  assert.deepEqual(findings, [
    'front matter: layout must be "post"',
    'front matter: title missing',
    'front matter: date "2026-01-16" does not match filename',
    'front matter: unknown category "Cooking"',
    'front matter: 2 tags (want 4-8)',
    'front matter: tag "One" is not lowercase',
    'front matter: description is 161 chars (max 160)',
    'front matter: image missing',
  ]);
});

test('reports a file without front matter', () => {
  const { findings } = checkPost(parseFrontMatter(BODY.join('\n')), NAME, ALLOWED);
  assert.ok(findings.includes('front matter: missing'));
  assert.ok(findings.includes('front matter: categories missing'));
  assert.ok(findings.includes('front matter: description missing'));
});

test('checks the feature image', () => {
  const at = (line) => check(FRONT_MATTER, ['Intro', line, '## References']).findings;
  assert.deepEqual(at('![]({{ "/a.jpg" | relative_url }})'), [
    'line 2: image without alt text',
    'line 2: feature alt text is too short to describe the image',
  ]);
  assert.deepEqual(at('![Featured image of the post](/a.jpg)'), [
    'line 2: feature alt text must describe what the image shows',
    'line 2: feature image should use the relative_url filter',
  ]);
  assert.deepEqual(check(FRONT_MATTER, ['## References', '![A late image of a build](/a.jpg)']).findings, [
    'body: no feature image before first ## heading',
  ]);
});

test('checks code blocks and the heading outline', () => {
  const body = [
    ...BODY.slice(0, 4),
    '# Title again',
    '### Skipped a level',
    '## Using Many Capital Words',
    '```',
    'plain',
    '```',
    '## References',
    '```yaml',
  ];
  const { findings, warnings } = check(FRONT_MATTER, body);
  assert.deepEqual(findings, [
    'line 5: H1 not allowed in body',
    'line 6: heading level skipped (H1 -> H3)',
    'line 8: code block without language',
    'line 12: unclosed code block',
  ]);
  assert.deepEqual(warnings, ['line 7: heading may not be sentence-case (Many, Capital, Words); ignore if proper nouns']);
});

test('checks Mermaid diagrams against the front matter', () => {
  const diagram = ['```mermaid', 'flowchart LR', '  A --> B', '```'];
  assert.deepEqual(check(FRONT_MATTER, [...BODY, ...diagram]).findings, [
    'front matter: body has mermaid block but mermaid: true is missing',
    "diagram 1: add accTitle and accDescr (the image's text alternative)",
  ]);
  assert.deepEqual(check(withField('mermaid: true'), BODY).findings, [
    'front matter: mermaid: true set but body has no mermaid block',
  ]);
});

test('requires References except for Scrum posts', () => {
  const body = BODY.slice(0, -1);
  assert.deepEqual(check(FRONT_MATTER, body).findings, [
    'body: no "## References" section (required for non-Scrum posts)',
  ]);
  const scrum = [...without('categories').slice(0, -1), 'categories: [Scrum]', '---'];
  assert.deepEqual(check(scrum, body).findings, []);
});

test('flags an "In this post" opening', () => {
  assert.deepEqual(check(FRONT_MATTER, ['In this post I explain things.', ...BODY.slice(1)]).findings, [
    'opening: starts with "In this post..." style phrasing',
  ]);
});

test('wants WebP, AVIF or SVG in the body, except for the front matter image', () => {
  const body = [
    ...BODY.slice(0, 4),
    '![A screenshot of the settings]({{ "/assets/images/2026/01/settings.png" | relative_url }})',
    '![The same screenshot as WebP]({{ "/assets/images/2026/01/settings.webp" | relative_url }})',
    '![An animation of the wheel](/assets/images/2026/01/wheel.gif)',
    '![A diagram of the flow](/assets/images/2026/01/flow.svg)',
    '',
    ...BODY.slice(4),
  ];
  assert.deepEqual(check(FRONT_MATTER, body).findings, [
    'line 5: use WebP, AVIF or SVG for images in the body (npm run images:optimize -- --min-kb 0 assets/images/2026/01/settings.png)',
    'line 7: use WebP, AVIF or SVG for images in the body (npm run images:optimize -- --min-kb 0 assets/images/2026/01/wheel.gif)',
  ]);
});

test('flags coaching comments left in the body, but not inside code blocks', () => {
  const body = [
    ...BODY.slice(0, 4),
    '<!-- COACH 1: what did you see here? -->',
    '',
    ...BODY.slice(4, 6),
    '```html',
    '<!-- COACH 2: an example in a code block -->',
    '```',
    '',
    '## References',
  ];
  assert.deepEqual(check(FRONT_MATTER, body).findings, ['line 5: coaching comment left in the post (remove before publishing)']);
});
