#!/usr/bin/env node
/**
 * Local-only gitleaks wrapper. Never uploads repository contents.
 * Looks for gitleaks on PATH, then %LOCALAPPDATA%/gitleaks/gitleaks.exe.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function resolveBinary() {
  const fromEnv = process.env.GITLEAKS_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;

  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['gitleaks'], {
    encoding: 'utf8',
  });
  if (which.status === 0) {
    const first = which.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (first) return first;
  }

  const local = path.join(process.env.LOCALAPPDATA || '', 'gitleaks', 'gitleaks.exe');
  if (fs.existsSync(local)) return local;

  return null;
}

const bin = resolveBinary();
if (!bin) {
  console.error(
    'gitleaks binary not found. Install from https://github.com/gitleaks/gitleaks/releases or set GITLEAKS_PATH.',
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const result = spawnSync(bin, args.length ? args : ['protect', '--staged', '--redact', '--config', '.gitleaks.toml'], {
  stdio: 'inherit',
  env: process.env,
});

process.exit(result.status ?? 1);
