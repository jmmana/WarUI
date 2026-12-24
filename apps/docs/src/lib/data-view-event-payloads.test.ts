// @vitest-environment node
// The payload of every data-view event (DATA-A14-F06): each place that emits one
// matches the published type, and a change of a published type fails here.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { beforeAll, describe, expect, it } from 'vitest';

const FOLDER = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../packages/components/src/components/data-view',
);

let checker: ts.TypeChecker;
let files: ts.SourceFile[];
let details: ts.Type;

beforeAll(() => {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(FOLDER, '../../../tsconfig.json'),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
  )!;
  const roots = config.fileNames.filter(
    (file) => file.includes('/components/data-view/') && !file.includes('.test.'),
  );
  const program = ts.createProgram(roots, config.options);
  checker = program.getTypeChecker();
  files = program
    .getSourceFiles()
    .filter((file) => file.fileName.includes('/components/data-view/'));
  const published = files
    .find((file) => file.fileName.endsWith('/types-events.ts'))!
    .statements.find(
      (node): node is ts.InterfaceDeclaration =>
        ts.isInterfaceDeclaration(node) &&
        node.name.text === 'WarDataViewEventDetails',
    )!;
  details = checker.getTypeAtLocation(published.name);
}, 120_000);

/** The structure of a type, spelled out, so a change inside a named type shows. */
function getShape(type: ts.Type, depth = 0): string {
  if (type.isUnion())
    return [...new Set(type.types.map((part) => getShape(part, depth)))]
      .sort()
      .join(' | ');
  if (checker.isArrayType(type))
    return `(${getShape(checker.getTypeArguments(type as ts.TypeReference)[0]!, depth)})[]`;
  const isPlain =
    type.getFlags() & ts.TypeFlags.Object &&
    !type.getCallSignatures().length &&
    !type.getStringIndexType();
  const properties = isPlain ? type.getProperties() : [];
  if (!properties.length || depth > 1) return checker.typeToString(type);
  const fields = properties.map((property) => {
    const optional = property.getFlags() & ts.SymbolFlags.Optional ? '?' : '';
    return `${property.getName()}${optional}: ${getShape(checker.getTypeOfSymbol(property), depth + 1)}`;
  });
  return `{ ${fields.sort().join('; ')} }`;
}

/** The name and detail of a call of `emit`, or nothing for another node. */
function getEmit(node: ts.Node): { name: ts.Expression; detail?: ts.Expression } | undefined {
  if (!ts.isCallExpression(node)) return undefined;
  const { expression } = node;
  const callee = ts.isPropertyAccessExpression(expression)
    ? expression.name.text
    : expression.getText();
  if (callee !== 'emit') return undefined;
  const all = [...node.arguments];
  // The helper of the media feature takes the host first.
  if (all[0] && !ts.isStringLiteralLike(all[0]) && !ts.isTemplateExpression(all[0])) all.shift();
  const [name, detail] = all;
  return name && (ts.isStringLiteralLike(name) || ts.isTemplateExpression(name))
    ? { name, detail }
    : undefined;
}

describe('data-view event payloads', () => {
  it('every emitted event is published, and its detail matches', () => {
    const problems: string[] = [];
    const emitted = new Set<string>();
    const visit = (node: ts.Node): void => {
      const found = getEmit(node);
      if (found) {
        const names = ts.isStringLiteralLike(found.name)
          ? [found.name.text]
          : ['mutation-pending', 'mutation-commit', 'mutation-rollback'];
        for (const name of names) {
          emitted.add(name);
          const published = details.getProperty(name);
          if (!published) problems.push(`not published: ${name}`);
          else if (
            found.detail &&
            !checker.isTypeAssignableTo(
              checker.getTypeAtLocation(found.detail),
              checker.getTypeOfSymbol(published),
            )
          )
            problems.push(`detail does not match: ${name}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    files.filter((file) => !file.fileName.includes('.test.')).forEach(visit);
    expect(problems).toEqual([]);
    const unused = details
      .getProperties()
      .map((property) => property.getName())
      .filter((name) => !emitted.has(name));
    expect(unused).toEqual([]);
  }, 120_000);

  it('keeps the published shapes', () => {
    const shapes = details
      .getProperties()
      .map((property) => `${property.getName()}: ${getShape(checker.getTypeOfSymbol(property))}`)
      .sort()
      .join('\n');
    expect(shapes).toMatchSnapshot();
  });
});
