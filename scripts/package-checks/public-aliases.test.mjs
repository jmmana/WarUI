// A 2.0.0 name that now stands for a renamed function must keep standing for the
// right one. public-aliases-2.0.0.txt lists them, checked by hand against 2.0.0:
// component/file oldName folder#declaredName
// After moving or renaming a target on purpose, update its line.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '../../packages/components/src');

/** Where `name`, imported from `spec` in the file `from`, is declared. */
function followSpec(from, spec, name, seen) {
  if (!spec.startsWith('.')) return { path: spec, name };
  const base = join(dirname(from), spec).replace(/\.js$/, '');
  return findDeclaration(`${base}.ts`, name, seen);
}

/** A name declared or imported in one parsed file. */
function findLocal(source, path, name, seen) {
  for (const node of source.statements) {
    if (ts.isVariableStatement(node)) {
      const found = node.declarationList.declarations.find(
        (d) => d.name.getText(source) === name,
      );
      if (!found) continue;
      const value = found.initializer;
      return value && ts.isIdentifier(value)
        ? findLocal(source, path, value.text, seen)
        : { path, name };
    }
    if (ts.isImportDeclaration(node)) {
      const bindings = node.importClause?.namedBindings;
      const found = bindings?.elements?.find((e) => e.name.text === name);
      if (found) {
        const inner = (found.propertyName ?? found.name).text;
        return followSpec(path, node.moduleSpecifier.text, inner, seen);
      }
    } else if (node.name?.text === name) return { path, name };
  }
  return undefined;
}

/** A name exported through one `export ... [from]` statement. */
function findReexport(node, source, path, name, seen) {
  const spec = node.moduleSpecifier?.text;
  if (!node.exportClause)
    return spec.startsWith('.')
      ? followSpec(path, spec, name, seen)
      : undefined;
  const found = node.exportClause.elements?.find((e) => e.name.text === name);
  if (!found) return undefined;
  const inner = (found.propertyName ?? found.name).text;
  return spec
    ? followSpec(path, spec, inner, seen)
    : findLocal(source, path, inner, seen);
}

/** The declaration an export of a source file stands for. */
function findDeclaration(path, name, seen = new Set()) {
  const key = `${path}#${name}`;
  if (seen.has(key) || !existsSync(path)) return undefined;
  seen.add(key);
  const text = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  for (const node of source.statements) {
    if (!ts.isExportDeclaration(node)) continue;
    const found = findReexport(node, source, path, name, seen);
    if (found) return found;
  }
  return findLocal(source, path, name, seen);
}

/** `folder#name`, so that splitting a file inside its folder changes nothing. */
function getTarget(file, name) {
  const found = findDeclaration(join(src, 'components', `${file}.ts`), name);
  if (!found) return 'missing';
  const folder = found.path.startsWith(src)
    ? relative(src, dirname(found.path))
    : found.path;
  return `${folder}#${found.name}`;
}

test('every renamed 2.0.0 name still stands for the same function', () => {
  const list = readFileSync(join(here, 'public-aliases-2.0.0.txt'), 'utf8');
  const lines = list.trim().split('\n');
  const now = lines.map((line) => {
    const [file, name] = line.split(' ');
    return `${file} ${name} ${getTarget(file, name)}`;
  });
  assert.ok(lines.length > 200, `only ${lines.length} aliases listed`);
  assert.deepEqual(now, lines);
});
