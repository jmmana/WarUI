// Shared TypeScript AST helpers for the weight map and the Material API diff.
import ts from 'typescript';

/** Parses TypeScript source text into a source file. */
export function parseSource(text, fileName = 'file.ts') {
  return ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
}

/** Returns the name text of a class member or declaration, or undefined. */
export function getMemberName(node) {
  const name = node.name;
  if (!name) return undefined;
  if (ts.isPrivateIdentifier(name)) return name.text;
  if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text;
  return undefined;
}

/** Tells whether a class member is private, protected or a #private name. */
export function isHiddenMember(node) {
  if (node.name && ts.isPrivateIdentifier(node.name)) return true;
  const flags = ts.getCombinedModifierFlags(node);
  return Boolean(
    flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected),
  );
}

/** Tells whether a class member is static. */
export function isStaticMember(node) {
  return Boolean(ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Static);
}

/** Lists the members of every class in the file, with kind, visibility and source text. */
export function listClassMembers(sourceFile) {
  const members = [];
  const visit = (node) => {
    if (ts.isClassDeclaration(node) || ts.isClassExpression(node)) {
      const className = node.name?.text ?? 'anonymous';
      for (const member of node.members) {
        const name = getMemberName(member);
        if (!name && !ts.isConstructorDeclaration(member)) continue;
        members.push({
          owner: className,
          name: name ?? 'constructor',
          kind: ts.SyntaxKind[member.kind],
          isHidden: isHiddenMember(member),
          isStatic: isStaticMember(member),
          node: member,
          text: member.getText(sourceFile),
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return members;
}

/** Lists the top-level functions and variables of the file with their source text. */
export function listTopLevelItems(sourceFile) {
  const items = [];
  for (const statement of sourceFile.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      items.push({
        name: statement.name.text,
        kind: 'function',
        text: statement.getText(sourceFile),
      });
    } else if (ts.isVariableStatement(statement)) {
      const names = statement.declarationList.declarations
        .map((declaration) => declaration.name.getText(sourceFile))
        .join(', ');
      items.push({
        name: names,
        kind: 'variable',
        text: statement.getText(sourceFile),
      });
    }
  }
  return items;
}
