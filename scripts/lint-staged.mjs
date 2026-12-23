#!/usr/bin/env node
/**
 * pre-commit: run ESLint only on staged TS/TSX files, never the whole project.
 */
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const staged = execFileSync(
  'git',
  ['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z', '--', '*.ts', '*.tsx'],
  {encoding: 'utf8'},
)
  .split('\0')
  .filter(Boolean);

if (!staged.length) process.exit(0);

const eslint = path.join('node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('ESLint is not installed. Run `yarn install` and commit again.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, '--no-warn-ignored', ...staged], {
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
