// PostToolUse hook: run markdownlint on a Markdown file right after Claude edits it.
// Exit code 2 feeds the lint output back to Claude so it can fix the violations.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path;

if (!file?.toLowerCase().endsWith('.md') || /[\\/](node_modules|_site|vendor)[\\/]/.test(file)) {
  process.exit(0);
}

// Runs the project's own markdownlint with the current Node binary: no shell and no PATH lookup,
// so nothing earlier on PATH can stand in for it.
const cli = join(input.cwd, 'node_modules', 'markdownlint-cli', 'markdownlint.js');
const result = spawnSync(process.execPath, [cli, file], {
  cwd: input.cwd,
  encoding: 'utf8',
});

if (result.status !== 0) {
  const output = (result.stderr || result.stdout)
    .split('\n')
    .filter((line) => !line.startsWith('npm notice'))
    .join('\n');
  process.stderr.write(`markdownlint violations in ${file}:\n${output}`);
  process.exit(2);
}
