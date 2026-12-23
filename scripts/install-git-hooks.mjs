import {chmodSync, copyFileSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, '.githooks');
const destDir = join(root, '.git', 'hooks');

if (!existsSync(join(root, '.git'))) {
  console.log('skip hooks: not a git checkout');
  process.exit(0);
}

mkdirSync(destDir, {recursive: true});
for (const name of ['pre-commit', 'commit-msg', 'pre-push']) {
  const from = join(srcDir, name);
  const to = join(destDir, name);
  copyFileSync(from, to);
  try {
    chmodSync(to, 0o755);
  } catch {
    // Windows may ignore chmod; fine.
  }
}
console.log('Installed pre-commit, commit-msg and pre-push git hooks into .git/hooks');
