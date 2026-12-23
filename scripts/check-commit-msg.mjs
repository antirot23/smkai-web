#!/usr/bin/env node
/**
 * Conventional Commits: type(scope?): subject
 * Types: feat|fix|perf|refactor|style|docs|test|chore|ci|build|revert
 * Co-authored-by / AI attribution trailers are forbidden.
 */
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: check-commit-msg.mjs <commit-msg-file>');
  process.exit(1);
}

const raw = fs.readFileSync(file, 'utf8').trim();
const first = raw.split('\n').find(line => line && !line.startsWith('#')) || '';

if (/^\s*Co-authored-by:/im.test(raw) || /cursoragent@cursor\.com/i.test(raw)) {
  console.error(
    'Co-authored-by / Cursor attribution trailers are forbidden. Remove them and commit again.',
  );
  process.exit(1);
}

if (/^Merge |^Revert "/i.test(first)) {
  process.exit(0);
}

const pattern =
  /^(feat|fix|perf|refactor|style|docs|test|chore|ci|build|revert)(\([a-z0-9/_-]+\))?(!)?: [a-z0-9].+/;

if (!pattern.test(first)) {
  console.error(
    `Invalid commit message:\n  ${first}\n\nExpected: type(scope): lowercase description\nExample: feat(chat): add sticker delivery`,
  );
  process.exit(1);
}

if (/: (updates|changes|fixes|final|wip)\.?$/i.test(first)) {
  console.error('Commit description is too vague. Be specific about why.');
  process.exit(1);
}
