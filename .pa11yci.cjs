// pa11y-ci config for the accessibility check in .github/workflows/site-checks.yml (npm run check:a11y).
// Every URL in the sitemap of the built site (_site/sitemap.xml, read with sitemapUrls from
// .claude/scripts/lib.mjs) is tested on a local server (npm run serve:site, port 4001, or PA11Y_BASE)
// against WCAG 2 AA with two engines, axe and HTML_CodeSniffer, because each finds issues the other misses.
// CommonJS (.cjs) because pa11y-ci loads the config with require(); it accepts a promise, which lets this
// file import the ES module. CHROME_PATH points at an installed Chrome (set in CI, optional locally), so
// Puppeteer does not need to download its own browser.
// levelCapWhenNeedsReview: axe results it cannot decide on ("incomplete", such as contrast of the arrow
// characters (nonBmp) or text under the fixed consent banner) are warnings, not errors; real violations
// still fail the build.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const base = process.env.PA11Y_BASE || 'http://localhost:4001';

module.exports = import('./.claude/scripts/lib.mjs').then(({ sitemapUrls }) => ({
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    levelCapWhenNeedsReview: 'warning',
    timeout: 60000,
    chromeLaunchConfig: {
      executablePath: process.env.CHROME_PATH || undefined,
      args: ['--no-sandbox'],
    },
  },
  urls: sitemapUrls(readFileSync(join(__dirname, '_site', 'sitemap.xml'), 'utf8'))
    .map((url) => new URL(new URL(url).pathname, base).href),
}));
