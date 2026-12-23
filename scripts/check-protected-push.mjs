#!/usr/bin/env node
/**
 * pre-push: block pushes that update protected remote refs, and block pushes
 * whose new commits carry Co-authored-by / AI attribution trailers.
 *
 * Reads stdin lines from git: <local_ref> <local_sha> <remote_ref> <remote_sha>
 * Lefthook must pass stdin (use_stdin: true).
 * Override for tests:
 *   echo "refs/heads/x SHA refs/heads/develop SHA" | node check-protected-push.mjs
 *   node check-protected-push.mjs --remote-ref refs/heads/develop
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const PROTECTED = new Set(['develop', 'pre-release', 'release', 'main', 'master']);
const ATTRIBUTION = /^\s*Co-authored-by:|cursoragent@cursor\.com/im;

function branchFromRef(ref) {
  if (!ref) return '';
  if (ref.startsWith('refs/heads/')) return ref.slice('refs/heads/'.length);
  if (ref.startsWith('refs/remotes/')) {
    const parts = ref.split('/');
    return parts.slice(3).join('/') || parts.at(-1) || '';
  }
  return ref;
}

function collectUpdates() {
  const idx = process.argv.indexOf('--remote-ref');
  if (idx !== -1 && process.argv[idx + 1]) {
    return [{localSha: '', remoteRef: process.argv[idx + 1].trim(), remoteSha: ''}];
  }

  let raw = '';
  try {
    raw = fs.readFileSync(0, 'utf8').trim();
  } catch {
    raw = '';
  }
  if (!raw) return [];
  return raw
    .split('\n')
    .map(line => line.trim().split(/\s+/))
    .filter(parts => parts.length >= 4)
    .map(([, localSha, remoteRef, remoteSha]) => ({localSha, remoteRef, remoteSha}));
}

const isZero = sha => !sha || /^0+$/.test(sha);

function attributedCommits({localSha, remoteSha}) {
  if (isZero(localSha)) return [];
  const range = isZero(remoteSha) ? [localSha, '--not', '--remotes'] : [`${remoteSha}..${localSha}`];
  let log = '';
  try {
    log = execFileSync('git', ['log', '--format=%H%x00%B%x01', ...range], {encoding: 'utf8'});
  } catch {
    return [];
  }
  return log
    .split('\x01')
    .map(entry => entry.trim())
    .filter(Boolean)
    .filter(entry => ATTRIBUTION.test(entry.split('\x00')[1] || ''))
    .map(entry => entry.split('\x00')[0].slice(0, 12));
}

const updates = collectUpdates();
const blocked = [];
const attributed = [];

for (const update of updates) {
  const name = branchFromRef(update.remoteRef);
  if (PROTECTED.has(name)) blocked.push(name);
  attributed.push(...attributedCommits(update));
}

if (attributed.length) {
  console.error(`
Push blocked: these commits contain Co-authored-by / Cursor attribution trailers:

  ${[...new Set(attributed)].join('\n  ')}

Rewrite them without the trailer (git commit --amend or interactive rebase), then push again.
`);
  process.exit(1);
}

if (blocked.length) {
  const list = [...new Set(blocked)].join(', ');
  console.error(`
Push to protected branch(es) blocked: ${list}

Push a working branch and open a PR instead:

  git switch -c chore/<short-name>
  git push -u origin HEAD
  gh pr create

GitHub Free cannot reject these pushes server-side; this local hook is the safeguard.
Protected: ${[...PROTECTED].join(', ')}
`);
  process.exit(1);
}

process.exit(0);
