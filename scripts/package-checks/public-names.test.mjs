// `./components/*` is a public path of @warlockcode/warui, so every name a module
// of it exported in 2.0.0 has to stay importable. public-names-2.0.0.txt lists
// them, one component per line: component|file:name name|file:name
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '../../packages/components/src/components');

/** The names one statement exports, following `export *` to local files. */
function getStatementNames(node, path, seen) {
  if (ts.isExportDeclaration(node)) {
    if (node.exportClause && ts.isNamedExports(node.exportClause))
      return node.exportClause.elements.map((e) => e.name.text);
    const spec = node.moduleSpecifier.text;
    if (!spec.startsWith('.')) return [];
    const target = join(dirname(path), spec.replace(/\.js$/, ''));
    return getExportedNames(`${target}.ts`, seen);
  }
  const modifiers = ts.canHaveModifiers(node) ? ts.getModifiers(node) : [];
  if (!modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword))
    return [];
  if (ts.isVariableStatement(node))
    return node.declarationList.declarations.map((d) => d.name.text);
  return node.name ? [node.name.text] : [];
}

/** Every name a source file exports; none when the file is gone. */
function getExportedNames(path, seen = new Set()) {
  if (seen.has(path) || !existsSync(path)) return [];
  seen.add(path);
  const text = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest);
  return source.statements.flatMap((node) =>
    getStatementNames(node, path, seen),
  );
}

test('every name 2.0.0 published under components/ is still exported', () => {
  const list = readFileSync(join(here, 'public-names-2.0.0.txt'), 'utf8');
  const lost = [];
  let count = 0;
  for (const line of list.trim().split('\n')) {
    const [component, ...files] = line.split('|');
    for (const entry of files) {
      const [file, names] = entry.split(':');
      const now = new Set(getExportedNames(join(src, component, `${file}.ts`)));
      const wanted = names.split(' ');
      count += wanted.length;
      for (const name of wanted)
        if (!now.has(name)) lost.push(`${component}/${file}: ${name}`);
    }
  }
  assert.ok(count > 20_000, `only ${count} names listed`);
  assert.deepEqual(lost, []);
});
