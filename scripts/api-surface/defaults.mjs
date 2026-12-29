// The values properties start with: class fields and constructors of the element
// and its bases, then the `props` of its lazy features.
import ts from 'typescript';

const getText = (node) => node.getText().replace(/\s+/g, '');

function addClassDefaults(declaration, found) {
  const set = (name, value) => found.has(name) || found.set(name, value);
  const visit = (node) => {
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      node.left.expression.kind === ts.SyntaxKind.ThisKeyword
    )
      set(node.left.name.text, getText(node.right));
    ts.forEachChild(node, visit);
  };
  for (const member of declaration.members) {
    if (ts.isConstructorDeclaration(member)) visit(member);
    if (ts.isPropertyDeclaration(member) && member.initializer)
      set(member.name.getText(), getText(member.initializer));
  }
}

const findProperty = (node, name) =>
  node.properties.find(
    (p) => ts.isPropertyAssignment(p) && p.name.getText() === name,
  )?.initializer;

function addFeatureDefaults(file, found) {
  const visit = (node) => {
    const [first] =
      ts.isCallExpression(node) &&
      node.expression.getText() === 'defineFeatures'
        ? node.arguments
        : [];
    const features =
      first && ts.isObjectLiteralExpression(first) ? first.properties : [];
    for (const feature of features) {
      const body = feature.initializer;
      if (!body || !ts.isObjectLiteralExpression(body)) continue;
      const props = findProperty(body, 'props');
      if (!props || !ts.isObjectLiteralExpression(props)) continue;
      for (const prop of props.properties)
        if (ts.isPropertyAssignment(prop) && !found.has(prop.name.getText()))
          found.set(prop.name.getText(), getText(prop.initializer));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
}

/** Name to source text of the first value, for the element of `type`. */
export function findDefaults(program, type, folder) {
  const found = new Map();
  const pending = [type];
  while (pending.length) {
    const current = pending.shift();
    const declaration = current.symbol?.valueDeclaration;
    if (!declaration?.getSourceFile().fileName.startsWith(folder)) continue;
    addClassDefaults(declaration, found);
    pending.push(...(current.getBaseTypes?.() ?? []));
  }
  for (const file of program.getSourceFiles())
    if (file.fileName.startsWith(folder)) addFeatureDefaults(file, found);
  return found;
}
