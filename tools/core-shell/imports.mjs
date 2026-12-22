// Rule 1: finds the static value imports that download together with a component core.
import { posix } from 'node:path';
import ts from 'typescript';

export const SOURCE_FOLDERS = ['packages/components/src/', 'packages/core/src/'];
const COMPONENTS_SOURCE = 'packages/components/src/';
const CORE_SOURCE = 'packages/core/src/';

/** Resolves an import specifier to a known source file, or null when it is outside the first load scope. */
export function resolveImport(from, specifier, files) {
  const fromCore = specifier.match(/^@warlockcode\/warui-core\/(.+)$/);
  if (!specifier.startsWith('.') && !fromCore) return null;
  const joined = fromCore ? CORE_SOURCE + fromCore[1] : posix.normalize(posix.join(posix.dirname(from), specifier));
  const base = joined.replace(/\.js$/, '');
  return [`${base}.ts`, `${base}/index.ts`, `${base}.js`].find((path) => files.has(path)) ?? null;
}

/** Tells whether a file belongs to the first-load scope (base/, tests and declaration files excluded). */
function isEagerScope(path) {
  const inScope = path.startsWith(CORE_SOURCE) || (path.startsWith(COMPONENTS_SOURCE) && !path.startsWith(`${COMPONENTS_SOURCE}base/`));
  return inScope && !/\.test\.|\.d\.ts$/.test(path);
}

/** Lists the files a source file imports or re-exports as values (import type is erased). */
export function listEagerImports(path, source, files) {
  const found = [];
  for (const node of source.statements) {
    const isModuleLink = (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier;
    if (!isModuleLink) continue;
    if (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly) continue;
    if (ts.isExportDeclaration(node) && node.isTypeOnly) continue;
    const target = resolveImport(path, node.moduleSpecifier.text, files);
    if (target && isEagerScope(target)) found.push(target);
  }
  return found;
}
