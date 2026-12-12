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
const args = new Set(process.argv.slice(2));

const diagrams = findDiagrams(['_posts', '_projects']);
const existing = existsSync(OUT_DIR) ? readdirSync(OUT_DIR) : [];
const { wanted, missing, unused } = diagramPlan(diagrams.keys(), existing);

if (args.has('--check')) {
  missing.forEach((f) => console.log(`missing: ${OUT_DIR}/${f} (${diagrams.get(f.slice(0, 12)).file})`));
  unused.forEach((f) => console.log(`unused: ${OUT_DIR}/${f}`));
  if (missing.length || unused.length) {
    console.log('Run `npm run diagrams` and commit assets/diagrams/.');
    process.exit(1);
  }
  console.log(`OK: ${diagrams.size} diagram(s), ${wanted.length} SVG(s) up to date`);
  process.exit(0);
}

unused.forEach((f) => {
  unlinkSync(join(OUT_DIR, f));
  console.log(`deleted ${OUT_DIR}/${f}`);
});

const todo = args.has('--force') ? wanted : missing;
if (todo.length) {
  mkdirSync(OUT_DIR, { recursive: true });
  const { default: puppeteer } = await import('puppeteer');
  const { renderMermaid } = await import('@mermaid-js/mermaid-cli');
  // The installed Chrome, so nobody needs Puppeteer's own browser download.
  const browser = await puppeteer.launch({ headless: true, channel: 'chrome' });
  try {
    await Promise.all(todo.map(async (name) => {
      const [hash, variant] = name.replace('.svg', '').split('-');
      const { data } = await renderMermaid(browser, diagrams.get(hash).source, 'svg', {
        backgroundColor: 'transparent',
        svgId: `diagram-${hash}-${variant}`,
        // Plain SVG text instead of HTML labels: the SVG is shown through <img>, and its text stays real text.
        mermaidConfig: { theme: MERMAID_THEMES[variant], htmlLabels: false, flowchart: { htmlLabels: false } },
      });
      writeFileSync(join(OUT_DIR, name), data);
      console.log(`rendered ${OUT_DIR}/${name}`);
    }));
  } finally {
    await browser.close();
  }
}
console.log(`${diagrams.size} diagram(s), ${todo.length} rendered, ${unused.length} deleted`);
