#!/usr/bin/env node
/**
 * Lefthook pre-commit: block direct commits on permanent branches.
 * Override for tests: node check-protected-branch.mjs --branch <name>
 */
import {execSync} from 'node:child_process';

const PROTECTED = new Set(['develop', 'pre-release', 'release', 'main', 'master']);

function currentBranch() {
  const idx = process.argv.indexOf('--branch');
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1].trim();
  }
  try {
    return execSync('git branch --show-current', {encoding: 'utf8'}).trim();
  } catch {
    return '';
  }
}

const branch = currentBranch();
if (!branch) {
  // Detached HEAD (rebase/cherry-pick) — allow; permanent-branch tip commits still go through named branches.
  process.exit(0);
}

if (PROTECTED.has(branch)) {
  console.error(`
Direct commits on '${branch}' are blocked.

Create a working branch first, then open a PR:

  git fetch origin
  git switch <default-branch>
  git pull --ff-only
  git switch -c chore/<short-name>

Protected branches: ${[...PROTECTED].join(', ')}
`);
  process.exit(1);
}

process.exit(0);
