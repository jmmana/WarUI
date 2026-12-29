// A changeset that names an unknown package stops `changeset version`, so the next release fails.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from './lib.mjs';

/** Folders that hold workspace packages (pnpm-workspace.yaml). */
const WORKSPACE_FOLDERS = ['packages', 'apps'];
const FRONT_MATTER = /^---\r?\n([\s\S]*?)^---/m;
const PACKAGE_LINE = /^\s*(['"]?)([^'":]+)\1\s*:/;

/** Names declared by the package.json of every workspace package under `root`. */
function loadWorkspaceNames(root) {
  const manifests = WORKSPACE_FOLDERS.filter((folder) => existsSync(join(root, folder))).flatMap((folder) =>
    readdirSync(join(root, folder)).map((name) => join(root, folder, name, 'package.json')),
  );
  return new Set(manifests.filter((path) => existsSync(path)).map((path) => JSON.parse(readFileSync(path, 'utf8')).name));
}

/** `file: name` for every package a changeset names that no workspace package has. */
export function findUnknownPackages(root = repoRoot) {
  const folder = join(root, '.changeset');
  if (!existsSync(folder)) return [];
  const known = loadWorkspaceNames(root);
  return readdirSync(folder)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .sort()
    .flatMap((file) => {
      const header = FRONT_MATTER.exec(readFileSync(join(folder, file), 'utf8'))?.[1] ?? '';
      return header
        .split('\n')
        .map((line) => PACKAGE_LINE.exec(line)?.[2].trim())
        .filter((name) => name && !known.has(name))
        .map((name) => `.changeset/${file}: ${name}`);
    });
}
