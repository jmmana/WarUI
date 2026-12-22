// ElementInternals is incomplete in jsdom, so components never call setFormValue, setValidity,
// checkValidity, reportValidity or touch `states` on it directly: they use the guarded helpers in
// src/functions/form/. See CONTRIBUTING.md, "Component weight rules".
import ts from 'typescript';
import { defaultSrc, isSource, read, rel, walk } from './lib.mjs';

const HELPERS = /(^|\/)functions\/form\/(set-internals-form-value|set-internals-validity|is-internals-valid|handle-internals-report|get-custom-states)\.ts$/;
/** Methods that elements also have under the same name: only flagged on an ElementInternals receiver. */
const SHARED_NAMES = new Set(['setValidity', 'checkValidity', 'reportValidity', 'states']);
/** Direct calls still allowed per file. THIS MAY ONLY SHRINK. */
export const ALLOWED = { 'components/transfer-list/war-transfer-list.ts': 3 };

/** Returns `line: member` for each direct ElementInternals use in one source text. */
export function findDirectCalls(text, file = 'source.ts') {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const aliases = new Set();
  const unwrap = (node) => {
    while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isNonNullExpression(node)) node = node.expression;
    return node;
  };
  const isInternals = (node) => {
    const target = unwrap(node);
    if (ts.isIdentifier(target)) return /internals$/i.test(target.text) || aliases.has(target.text);
    return ts.isPropertyAccessExpression(target) && /internals$/i.test(target.name.text);
  };
  const collect = (node) => {
    if ((ts.isVariableDeclaration(node) || ts.isParameter(node)) && ts.isIdentifier(node.name)) {
      if (node.type?.getText(source).includes('ElementInternals') || (node.initializer && isInternals(node.initializer)))
        aliases.add(node.name.text);
    }
    ts.forEachChild(node, collect);
  };
  collect(source);
  const found = [];
  const visit = (node) => {
    if (ts.isPropertyAccessExpression(node)) {
      const member = node.name.text;
      const isCall = ts.isCallExpression(node.parent) && node.parent.expression === node;
      const isDirect =
        (member === 'setFormValue' && isCall) ||
        (SHARED_NAMES.has(member) && (isCall || member === 'states') && isInternals(node.expression));
      if (isDirect) found.push(`${source.getLineAndCharacterOfPosition(node.name.getStart(source)).line + 1}: ${member}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** Returns a message per file whose direct calls differ from the allowed count. */
export function findInternalsViolations(srcDir = defaultSrc, allowed = ALLOWED) {
  const out = [];
  for (const file of walk(srcDir, isSource)) {
    const name = rel(file, srcDir);
    if (HELPERS.test(name)) continue;
    const found = findDirectCalls(read(file), name);
    const limit = allowed[name] ?? 0;
    if (found.length > limit) out.push(...found.map((line) => `${name}:${line}`));
    else if (found.length < limit) out.push(`${name}: ${found.length} direct call(s) left, lower ALLOWED from ${limit}`);
  }
  return out;
}
