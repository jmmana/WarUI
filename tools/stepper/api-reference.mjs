import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const entry = `${root}packages/components/src/components/stepper/exports.ts`;
const output = `${root}apps/docs/src/lib/stepper-api.generated.json`;
const config = ts.readConfigFile(`${root}packages/components/tsconfig.json`, ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, `${root}packages/components`);
const program = ts.createProgram([entry], parsed.options);
const checker = program.getTypeChecker();
const source = program.getSourceFile(entry);
const entries = [];
const text = (parts) => ts.displayPartsToString(parts ?? []);
const publicDeclaration = (node) => !node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.PrivateKeyword || modifier.kind === ts.SyntaxKind.ProtectedKeyword || modifier.kind === ts.SyntaxKind.StaticKeyword);
const add = (symbol, name, category, defaults = new Map()) => {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  if (!declaration) return;
  const tags = symbol.getJsDocTags(checker);
  if (tags.some((tag) => tag.name === 'internal')) return;
  entries.push({ name, category, type: checker.typeToString(checker.getTypeOfSymbolAtLocation(symbol, declaration), declaration, ts.TypeFormatFlags.NoTruncation), description: text(symbol.getDocumentationComment(checker)), default: defaults.get(symbol.name) ?? tags.find((tag) => tag.name === 'default')?.text?.map((part) => part.text).join(''), deprecated: tags.find((tag) => tag.name === 'deprecated')?.text?.map((part) => part.text).join(''), since: tags.find((tag) => tag.name === 'since')?.text?.map((part) => part.text).join(''), example: tags.find((tag) => tag.name === 'example')?.text?.map((part) => part.text).join('') });
};
for (const exported of checker.getExportsOfModule(checker.getSymbolAtLocation(source))) {
  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  add(symbol, exported.name, 'export');
  for (const declaration of symbol.declarations ?? []) {
    if (!ts.isClassDeclaration(declaration) && !ts.isInterfaceDeclaration(declaration)) continue;
    const defaults = new Map();
    for (const member of declaration.members) {
      if (ts.isPropertyDeclaration(member) && member.initializer) defaults.set(member.name.getText(), member.initializer.getText());
      if (ts.isConstructorDeclaration(member)) for (const statement of member.body?.statements ?? []) {
        if (!ts.isExpressionStatement(statement) || !ts.isBinaryExpression(statement.expression)) continue;
        const { left, right, operatorToken } = statement.expression;
        if (operatorToken.kind === ts.SyntaxKind.EqualsToken && ts.isPropertyAccessExpression(left) && left.expression.kind === ts.SyntaxKind.ThisKeyword) defaults.set(left.name.text, right.getText());
      }
    }
    for (const member of declaration.members) {
      if (!member.name || !publicDeclaration(member)) continue;
      const property = checker.getSymbolAtLocation(member.name);
      if (property) add(property, `${exported.name}.${property.name}`, ts.isMethodDeclaration(member) || ts.isMethodSignature(member) ? 'method' : 'property', defaults);
    }
    for (const tag of ts.getJSDocTags(declaration)) {
      if (!['fires', 'csspart', 'slot'].includes(tag.tagName.text)) continue;
      const comment = typeof tag.comment === 'string' ? tag.comment : '';
      const [name, ...description] = comment.split(' - ');
      entries.push({ name: `${exported.name}.${name}`, category: tag.tagName.text, type: '', description: description.join(' - ') });
    }
  }
}
const unique = [...new Map(entries.map((entry) => [`${entry.category}:${entry.name}`, entry])).values()].sort((a, b) => a.name.localeCompare(b.name));
const result = { version: 'workspace', source: 'packages/components/src/components/stepper/exports.ts', entries: unique };
const serialized = `${JSON.stringify(result, null, 2)}\n`;
const missing = unique.filter((entry) => !entry.description.trim()).map((entry) => entry.name);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== serialized) throw new Error('Stepper API snapshot is stale. Run node tools/stepper/api-reference.mjs.');
  if (missing.length) throw new Error(`Missing public API descriptions (${missing.length}): ${missing.join(', ')}`);
} else {
  writeFileSync(output, serialized);
  console.log(`Generated ${unique.length} API entries; ${missing.length} need descriptions. No release snapshots inferred.`);
}
