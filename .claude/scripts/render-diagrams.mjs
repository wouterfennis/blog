// Renders every ```mermaid block in _posts/ and _projects/ to a light and a dark SVG in assets/diagrams/,
// named after the hash of the block's source (lib.mjs diagramHash). _plugins/mermaid_diagrams.rb swaps the
// blocks for these files at build time, so pages load no Mermaid JavaScript and work without JavaScript.
//
//   npm run diagrams            render missing SVGs and delete ones no post uses any more
//   npm run diagrams -- --force render all SVGs again (after a Mermaid upgrade)
//   npm run check:diagrams      exit 1 when an SVG is missing or unused (CI; needs no browser)
//
// Finding the diagrams and deciding what to render is in lib.mjs (findDiagrams, diagramPlan), with tests.
// Rendering uses @mermaid-js/mermaid-cli, which drives the installed Chrome through Puppeteer. The SVGs are
// committed, so the GitHub Pages build itself needs neither Node nor a browser for diagrams.
import { existsSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { diagramPlan, findDiagrams } from './lib.mjs';

const OUT_DIR = 'assets/diagrams';
const MERMAID_THEMES = { light: 'default', dark: 'dark' };
const HASH_LENGTH = 12;
const args = new Set(process.argv.slice(2));

const diagrams = findDiagrams(['_posts', '_projects']);
const existing = existsSync(OUT_DIR) ? readdirSync(OUT_DIR) : [];
const { wanted, missing, unused } = diagramPlan(diagrams.keys(), existing);

/**
 * Reports missing and unused SVGs without changing anything (CI mode).
 *
 * @returns {number} The exit code: 0 when the SVGs match the diagrams, 1 otherwise.
 */
const checkOnly = () => {
  missing.forEach((file) => console.log(`missing: ${OUT_DIR}/${file} (${diagrams.get(file.slice(0, HASH_LENGTH)).file})`));
  unused.forEach((file) => console.log(`unused: ${OUT_DIR}/${file}`));
  if (missing.length || unused.length) {
    console.log('Run `npm run diagrams` and commit assets/diagrams/.');
    return 1;
  }
  console.log(`OK: ${diagrams.size} diagram(s), ${wanted.length} SVG(s) up to date`);
  return 0;
};

/**
 * Renders one SVG file.
 *
 * @param {object} browser The Puppeteer browser.
 * @param {(browser: object, source: string, format: string, options: object) => Promise<{ data: Uint8Array }>} renderMermaid
 *   mermaid-cli's render function.
 * @param {string} name The file name: <hash>-<light|dark>.svg.
 * @returns {Promise<void>} Resolves when the file is written.
 */
const renderOne = async (browser, renderMermaid, name) => {
  const [hash, variant] = name.replace('.svg', '').split('-');
  const { data } = await renderMermaid(browser, diagrams.get(hash).source, 'svg', {
    backgroundColor: 'transparent',
    svgId: `diagram-${hash}-${variant}`,
    // Plain SVG text instead of HTML labels: the SVG is shown through <img>, and its text stays real text.
    mermaidConfig: { theme: MERMAID_THEMES[variant], htmlLabels: false, flowchart: { htmlLabels: false } },
  });
  writeFileSync(join(OUT_DIR, name), data);
  console.log(`rendered ${OUT_DIR}/${name}`);
};

/**
 * Renders the given SVG files in the installed Chrome, so nobody needs Puppeteer's own browser download.
 * Puppeteer and mermaid-cli load only here, so check mode needs no browser.
 *
 * @param {string[]} names The file names to render.
 * @returns {Promise<void>} Resolves when every file is written and the browser is closed.
 */
const renderAll = async (names) => {
  mkdirSync(OUT_DIR, { recursive: true });
  const { default: puppeteer } = await import('puppeteer');
  const { renderMermaid } = await import('@mermaid-js/mermaid-cli');
  const browser = await puppeteer.launch({ headless: true, channel: 'chrome' });
  try {
    await Promise.all(names.map((name) => renderOne(browser, renderMermaid, name)));
  } finally {
    await browser.close();
  }
};

if (args.has('--check')) {
  process.exit(checkOnly());
}

unused.forEach((file) => {
  unlinkSync(join(OUT_DIR, file));
  console.log(`deleted ${OUT_DIR}/${file}`);
});

const todo = args.has('--force') ? wanted : missing;
if (todo.length) {
  await renderAll(todo);
}
console.log(`${diagrams.size} diagram(s), ${todo.length} rendered, ${unused.length} deleted`);
