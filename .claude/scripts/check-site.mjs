// Crawls the built site (default: _site) and reports SEO and link problems. Prints only findings.
// Usage: bundle exec jekyll build && npm run check:site [-- _site]   (exit 1 when findings exist)
//
// Checks: broken internal links and assets, missing #anchors, og:image targets, sitemap URLs,
// title / description / canonical / exactly one <h1>, duplicate titles, invalid JSON-LD,
// and the presence of robots.txt, sitemap.xml, feed.xml and llms.txt.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, repoPath } from './lib.mjs';

const REQUIRED_FILES = ['robots.txt', 'sitemap.xml', 'feed.xml', 'llms.txt', 'llms-full.txt'];
const rootArg = process.argv[2] ?? '_site';
// The folder comes from the command line (often typed by an agent): only a folder inside the repository,
// so a mistyped or crafted argument such as ../../ cannot make the crawler read files elsewhere.
const root = repoPath(rootArg);
// Absolute URLs on this host count as internal links; the host comes from _config.yml.
const siteUrl = readConfig().url.replace(/\/$/, '');

if (!root) {
  console.error(`${rootArg}: not a folder inside this repository`);
  process.exit(2);
}
if (!existsSync(root)) {
  console.error(`${rootArg} not found. Build the site first: bundle exec jekyll build`);
  process.exit(2);
}

const issues = [];
let checked = 0;

/**
 * Lists every HTML file under a folder.
 *
 * @param {string} dir The folder to search.
 * @returns {string[]} The file paths.
 */
const listHtmlFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) {
    return listHtmlFiles(path);
  }
  return name.endsWith('.html') ? [path] : [];
});

/**
 * Tells whether a path exists in the build with exactly this case. Case-sensitive on every OS: GitHub Pages
 * serves from a case-sensitive file system, Windows and macOS do not.
 *
 * @param {string} relative The path from the site root, with forward slashes.
 * @returns {boolean} True when every part of the path exists with this exact case.
 */
const existsExact = (relative) => {
  let current = root;
  for (const part of relative.split('/').filter(Boolean)) {
    if (!statSync(current).isDirectory() || !readdirSync(current).includes(part)) {
      return false;
    }
    current = join(current, part);
  }
  return true;
};

/**
 * Tells whether a site path leads to a file or a folder with an index.html. The query and fragment are ignored.
 *
 * @param {string} url A path from the site root, such as /2025/01/31/post/.
 * @returns {boolean} True when the build has something to serve there.
 */
const resolves = (url) => {
  const clean = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (!clean) {
    return true;
  }
  if (!existsExact(clean)) {
    return false;
  }
  return statSync(join(root, clean)).isFile() || existsExact(`${clean}/index.html`);
};

/**
 * Turns an absolute URL on this site into a site path; other URLs stay as they are.
 *
 * @param {string} url The URL.
 * @returns {string} The path from the site root, or the URL unchanged.
 */
const toLocal = (url) => (url.startsWith(siteUrl) ? url.slice(siteUrl.length) || '/' : url);

/**
 * Checks the page's head and outline: a title, a description, a canonical link and exactly one <h1>.
 *
 * @param {string} html The page source.
 * @param {string} page The page path, for messages.
 * @param {Map<string, string[]>} titles Pages per title, filled in for the duplicate check.
 */
const checkHead = (html, page, titles) => {
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1];
  if (title) {
    titles.set(title, [...(titles.get(title) ?? []), page]);
  } else {
    issues.push(`${page}: no <title>`);
  }
  if (!/<meta name="description"|<meta property="og:description"/.test(html)) {
    issues.push(`${page}: no description`);
  }
  if (!/<link rel="canonical"/.test(html)) {
    issues.push(`${page}: no canonical`);
  }
  const h1Count = (html.match(/<h1\b/g) ?? []).length;
  if (h1Count !== 1) {
    issues.push(`${page}: ${h1Count} <h1> elements (want 1)`);
  }
};

/**
 * Checks that every JSON-LD block on the page parses.
 *
 * @param {string} html The page source.
 * @param {string} page The page path, for messages.
 */
const checkJsonLd = (html, page) => {
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(match[1]);
    } catch {
      issues.push(`${page}: invalid JSON-LD`);
    }
  }
};

/**
 * Checks that the social preview images on this site exist in the build.
 *
 * @param {string} html The page source.
 * @param {string} page The page path, for messages.
 */
const checkOgImages = (html, page) => {
  for (const match of html.matchAll(/<meta property="og:image" content="([^"]+)"/g)) {
    checked += 1;
    if (match[1].startsWith(siteUrl) && !resolves(toLocal(match[1]))) {
      issues.push(`${page}: og:image target missing ${match[1]}`);
    }
  }
};

/**
 * Tells whether a link is checked: internal paths and absolute URLs on this site, not mail, phone, data,
 * fragment-only, protocol-relative or external links.
 *
 * @param {string} url The href or src value.
 * @returns {boolean} True when the link points into this site.
 */
const isInternal = (url) => {
  if (/^(mailto:|tel:|data:|#|\/\/)/.test(url)) {
    return false;
  }
  return !/^https?:/.test(url) || url.startsWith(siteUrl);
};

/**
 * Checks that every internal link and asset on the page exists in the build.
 *
 * @param {string} html The page source.
 * @param {string} page The page path, for messages.
 */
const checkLinks = (html, page) => {
  const urls = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]).filter(isInternal);
  for (const url of urls) {
    checked += 1;
    const target = toLocal(url);
    if (target.startsWith('/') && !resolves(target)) {
      issues.push(`${page}: broken link or asset ${url}`);
    }
  }
};

/**
 * Checks that every #fragment link on the page has an element with that id.
 *
 * @param {string} html The page source.
 * @param {string} page The page path, for messages.
 */
const checkAnchors = (html, page) => {
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    if (!html.includes(`id="${match[1]}"`)) {
      issues.push(`${page}: missing anchor #${match[1]}`);
    }
  }
};

/**
 * Runs every page check on one HTML file. The 404 page is skipped: it has no canonical by design.
 *
 * @param {string} file Path to the HTML file.
 * @param {Map<string, string[]>} titles Pages per title, filled in for the duplicate check.
 */
const checkPage = (file, titles) => {
  const page = `/${file.replaceAll('\\', '/').slice(root.length + 1).replace(/index\.html$/, '')}`;
  if (page === '/404.html') {
    return;
  }
  const html = readFileSync(file, 'utf8');
  checkHead(html, page, titles);
  checkJsonLd(html, page);
  checkOgImages(html, page);
  checkLinks(html, page);
  checkAnchors(html, page);
};

/**
 * Checks that every sitemap URL is on this host and exists in the build.
 */
const checkSitemap = () => {
  const sitemapPath = join(root, 'sitemap.xml');
  if (!existsSync(sitemapPath)) {
    return;
  }
  for (const match of readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    checked += 1;
    if (!match[1].startsWith(siteUrl)) {
      issues.push(`sitemap: URL on another host ${match[1]}`);
    } else if (!resolves(toLocal(match[1]))) {
      issues.push(`sitemap: URL not in the build ${match[1]}`);
    }
  }
};

const htmlFiles = listHtmlFiles(root);
const titles = new Map();
htmlFiles.forEach((file) => checkPage(file, titles));

for (const [title, pages] of titles) {
  if (pages.length > 1) {
    issues.push(`duplicate title "${title}": ${pages.join(', ')}`);
  }
}
REQUIRED_FILES
  .filter((required) => !existsSync(join(root, required)))
  .forEach((required) => issues.push(`missing ${required}`));
checkSitemap();

if (issues.length) {
  console.log(`${issues.length} finding(s) in ${htmlFiles.length} pages (${checked} links, assets and URLs checked)`);
  issues.forEach((issue) => console.log(`- ${issue}`));
  process.exit(1);
}
console.log(`OK: ${htmlFiles.length} pages, ${checked} links, assets and URLs checked`);
