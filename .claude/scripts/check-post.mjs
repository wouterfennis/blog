// Deterministic pre-publish checks for one post. Prints only findings.
// Usage: npm run check:post -- _posts/YYYY-MM-DD-slug.md   (exit 1 when findings exist)
// The checks themselves live in post-checks.mjs (tested in post-checks.test.mjs).
import { basename } from 'node:path';
import { readCategories, readPost, repoPath } from './lib.mjs';
import { checkPost } from './post-checks.mjs';

const arg = process.argv[2];
if (!arg) {
  console.error('Usage: npm run check:post -- <path-to-post>');
  process.exit(2);
}
// The path comes from the command line (often typed by an agent): only Markdown files inside the repository.
const path = repoPath(arg, '.md');
if (!path) {
  console.error(`${arg}: not a Markdown file inside this repository`);
  process.exit(2);
}

// Allowed categories come from the category/ pages, so they cannot drift from the site.
const name = basename(path).replace(/\.md$/, '');
const { findings, warnings } = checkPost(readPost(path), name, readCategories());

if (findings.length) {
  console.log(`${arg}: ${findings.length} finding(s)`);
  findings.forEach((finding) => console.log(`- ${finding}`));
}
// Warnings never change the exit code: the heading heuristic cannot tell proper nouns from capitalisation mistakes.
warnings.forEach((warning) => console.log(`${arg}: warning: ${warning}`));
if (findings.length) {
  process.exit(1);
}
if (!warnings.length) {
  console.log(`${arg}: OK`);
}
