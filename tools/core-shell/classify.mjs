// Rule 1 (empty-shell core): classifies every function of a source file as stub, @exception or own logic.
import ts from 'typescript';

const FUNCTION_KINDS = new Set([
  ts.SyntaxKind.MethodDeclaration,
  ts.SyntaxKind.Constructor,
  ts.SyntaxKind.GetAccessor,
  ts.SyntaxKind.SetAccessor,
  ts.SyntaxKind.FunctionDeclaration,
  ts.SyntaxKind.ArrowFunction,
  ts.SyntaxKind.FunctionExpression,
]);
/** Statements a stub may contain: hand work to a feature, call super, set a plain default, return. */
const STUB_PATTERNS = [
  /feature/i,
  /\bimport\(/,
  /^(return )?super[.(]/,
  /^this\.requestUpdate\(\);?$/,
  /^return;?$/,
  /^this\.[\w$#]+ = ([\w$.]+|'[^']*'|"[^"]*"|`[^`$]*`|-?\d+(\.\d+)?|\[\]|\{\}|true|false|null|undefined|new (Set|Map|WeakMap|WeakSet)\(\));?$/,
];

/** Tells whether a node is a function that has a body (or an arrow function). */
function isFunctionNode(node) {
  return FUNCTION_KINDS.has(node.kind) && Boolean(node.body || node.kind === ts.SyntaxKind.ArrowFunction);
}

/** Tells whether a function only hands work to a feature (a stub). */
export function isStub(node) {
  if (node.name?.getText?.() === 'render' && !node.getText().includes('${')) return true;
  if (!node.body) return true;
  const statements = ts.isBlock(node.body) ? node.body.statements : [node.body];
  return statements.every((statement) => {
    const text = statement.getText().replace(/\s+/g, ' ').trim();
    return STUB_PATTERNS.some((pattern) => pattern.test(text));
  });
}

/** Returns the comment text written before the member that owns a function. */
function readLeadingText(node) {
  let owner = node;
  while (owner.parent && !ts.isSourceFile(owner.parent) && !ts.isClassDeclaration(owner.parent)
    && !ts.isClassExpression(owner.parent) && !FUNCTION_KINDS.has(owner.parent.kind)) owner = owner.parent;
  return owner.getFullText().slice(0, owner.getStart() - owner.getFullStart());
}

/** Returns a readable name for a function node. */
function readFunctionName(node) {
  if (node.name?.getText) return node.name.getText();
  if (node.kind === ts.SyntaxKind.Constructor) return 'constructor';
  return ts.isVariableDeclaration(node.parent) ? node.parent.name.getText() : '(anonymous)';
}

/** Classifies the outermost functions of a file: kind is stub, exception or logic. */
export function classifyFunctions(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const functions = [];
  const visit = (node, inside) => {
    const isFunction = isFunctionNode(node);
    if (isFunction && !inside) {
      let kind = isStub(node) ? 'stub' : 'logic';
      if (/@exception/.test(readLeadingText(node))) kind = 'exception';
      functions.push({ name: readFunctionName(node), kind });
    }
    ts.forEachChild(node, (child) => visit(child, inside || isFunction));
  };
  visit(source, false);
  return { source, functions };
}
