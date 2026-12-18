// Tells IndexNow (Bing, Yandex, Seznam, ...) that the site changed: submits every URL in the live
// sitemap. Run by the indexnow job in .github/workflows/deploy.yml after each deploy; the site is small,
// so sending all URLs is simpler than working out which ones changed.
// The key comes from `indexnow_key` in _config.yml; <key>.txt in the site root proves ownership.
// Usage: node .claude/scripts/indexnow.mjs [--dry-run]
import { readConfig, sitemapUrls } from './lib.mjs';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

const config = readConfig();
const site = config.url.replace(/\/$/, '');
const key = config.indexnow_key;
if (!key) {
  console.log('No indexnow_key in _config.yml; nothing to do.');
  process.exit(0);
}

const response = await fetch(`${site}/sitemap.xml`);
if (!response.ok) {
  throw new Error(`sitemap.xml: HTTP ${response.status}`);
}
const urlList = sitemapUrls(await response.text());
const body = { host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList };

if (process.argv.includes('--dry-run')) {
  console.log(`Would submit ${urlList.length} URL(s) for ${body.host}`);
  process.exit(0);
}

const result = await fetch(INDEXNOW_ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
// 200 and 202 mean accepted; anything else is worth a look, but never blocks a deploy (see deploy.yml).
console.log(`IndexNow: HTTP ${result.status} for ${urlList.length} URL(s)`);
if (!result.ok) {
  process.exit(1);
}
