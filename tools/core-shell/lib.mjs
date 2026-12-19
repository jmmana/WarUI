// Rule 1 (empty-shell core) measurement: own-logic functions that download with each component's first load.
// Reads the working tree (fs), not git. The core file is the one calling defineWarElement('<name>'.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { classifyFunctions } from './classify.mjs';
import { listEagerImports, SOURCE_FOLDERS } from './imports.mjs';

const COMPONENTS_DIR = 'packages/components/src/components/';
/** Folders under components/ that are not components. */
export const NOT_COMPONENTS = ['calendar', 'chart-kit'];
const SKIPPED_FOLDERS = ['node_modules', 'dist', '.git'];

/** Lists every file (relative paths) under a folder. */
function walkFolder(root, folder, found) {
  let names;
  try { names = readdirSync(join(root, folder)); } catch { return; }
  for (const name of names) {
    if (SKIPPED_FOLDERS.includes(name)) continue;
    const path = `${folder}${name}`;
    if (statSync(join(root, path)).isDirectory()) walkFolder(root, `${path}/`, found);
    else found.add(path);
  }
}

/** Lists the source files of the first-load scope. */
export function listSourceFiles(root) {
  const found = new Set();
  for (const folder of SOURCE_FOLDERS) walkFolder(root, folder, found);
  return found;
}

/** Lists the component folder names. */
export function listComponentNames(files) {
  const names = new Set();
  for (const path of files) if (path.startsWith(COMPONENTS_DIR)) names.add(path.slice(COMPONENTS_DIR.length).split('/')[0]);
  return [...names].filter((name) => !NOT_COMPONENTS.includes(name) && !name.includes('.')).sort();
}

/** Finds the core file of a component: the one calling defineWarElement('<name>'. */
export function findCoreFile(root, name, files) {
  const folder = `${COMPONENTS_DIR}${name}/`;
  const pattern = new RegExp(`defineWarElement\\(\\s*'${name}'`);
  const candidates = [...files].filter((path) => path.startsWith(folder) && path.endsWith('.ts') && !/\.test\./.test(path));
  const hit = candidates.find((path) => pattern.test(readFileSync(join(root, path), 'utf8')));
  return hit ?? (files.has(`${folder}war-${name}.ts`) ? `${folder}war-${name}.ts` : null);
}

/** Measures one component: walks the core file and its eager imports, counts functions by kind. */
export function measureComponent(root, core, files) {
  const seen = new Set([core]);
  const queue = [core];
  const counts = { stubs: 0, exceptions: 0, logic: 0 };
  while (queue.length) {
    const path = queue.shift();
    const { source, functions } = classifyFunctions(path, readFileSync(join(root, path), 'utf8'));
    for (const fn of functions) counts[fn.kind === 'stub' ? 'stubs' : fn.kind === 'exception' ? 'exceptions' : 'logic']++;
    for (const next of listEagerImports(path, source, files)) {
      if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
  }
  return { core: core.slice(COMPONENTS_DIR.length), eagerFiles: seen.size, ...counts };
}

/** Measures every component of a repository root; returns { name: { core, eagerFiles, stubs, exceptions, logic } }. */
export function measureTree(root) {
  const files = listSourceFiles(root);
  const result = {};
  for (const name of listComponentNames(files)) {
    const core = findCoreFile(root, name, files);
    if (core) result[name] = measureComponent(root, core, files);
  }
  return result;
}
