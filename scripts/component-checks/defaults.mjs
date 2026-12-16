// Feature prop defaults inside defineFeatures({...}) must be literals. A shared constant, an
// identifier or Object.freeze(...) would make every instance share (or be unable to equal) one
// array/object. Write [] / {} inline: the runtime compares emptiness, not identity.
import ts from 'typescript';
import { defaultSrc, isSource, read, rel, walk } from './lib.mjs';

const unwrap = (n) => {
  while (ts.isAsExpression(n) || ts.isParenthesizedExpression(n) || ts.isSatisfiesExpression(n) || ts.isNonNullExpression(n)) n = n.expression;
  return n;
};

function badDefault(node) {
  const n = unwrap(node);
  if (ts.isIdentifier(n)) return n.text === 'undefined' ? null : `shared constant "${n.text}"`;
  if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) return 'shared constant (property access)';
  if (ts.isCallExpression(n) || ts.isNewExpression(n)) return `call "${n.getText().slice(0, 40)}" (frozen or shared value)`;
  if (ts.isArrayLiteralExpression(n))
    return n.elements.map((e) => (ts.isSpreadElement(e) ? 'spread in default' : badDefault(e))).find(Boolean) ?? null;
  if (ts.isObjectLiteralExpression(n))
    return n.properties.map((p) => (ts.isPropertyAssignment(p) ? badDefault(p.initializer) : 'non-literal member')).find(Boolean) ?? null;
  return null;
}

/** Scans TypeScript `text`; returns [{ line, feature, prop, reason }]. */
export function findBadDefaults(text, fileName = 'x.ts') {
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  const out = [];
  const visit = (n) => {
    if (ts.isCallExpression(n) && n.expression.getText(sf) === 'defineFeatures' && n.arguments[0] && ts.isObjectLiteralExpression(n.arguments[0])) {
      for (const f of n.arguments[0].properties) {
        if (!ts.isPropertyAssignment(f) || !ts.isObjectLiteralExpression(f.initializer)) continue;
        const props = f.initializer.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === 'props');
        if (!props || !ts.isPropertyAssignment(props) || !ts.isObjectLiteralExpression(unwrap(props.initializer))) continue;
        for (const p of unwrap(props.initializer).properties) {
          const reason = ts.isPropertyAssignment(p) ? badDefault(p.initializer) : 'non-literal member';
          if (reason) out.push({ line: sf.getLineAndCharacterOfPosition(p.getStart(sf)).line + 1, feature: f.name.getText(sf), prop: p.name?.getText(sf) ?? '?', reason });
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

export function checkDefaults(srcDir = defaultSrc) {
  return walk(srcDir, isSource).flatMap((f) =>
    findBadDefaults(read(f), f).map((d) => ({ ...d, file: rel(f, srcDir) })),
  );
}
