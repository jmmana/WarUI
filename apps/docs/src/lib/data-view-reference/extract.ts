/**
 * Reads the public members of war-data-view from its typed source with the
 * TypeScript compiler: options, methods and events. Node only: the reference
 * test writes the result to reference.json.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export interface ExtractedEntry {
  kind: 'option' | 'method' | 'event';
  name: string;
  /** The type, or one line per overload for a method. */
  type: string;
  description: string;
  deprecated?: string;
  readonly?: boolean;
  /** Parameters of a method, from its first signature. */
  params?: ExtractedParam[];
  returns?: string;
}

export interface ExtractedParam {
  name: string;
  /** The type with aliases resolved when they are literal unions. */
  type: string;
  optional: boolean;
}

const COMPONENTS = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../../packages/components',
);
const FOLDER = join(COMPONENTS, 'src/components/data-view');
const FORMAT =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const HIDDEN =
  ts.ModifierFlags.Private |
  ts.ModifierFlags.Protected |
  ts.ModifierFlags.Static;

/** The checker orders a union by what it met first, so sort the literal ones. */
const sortLiterals = (text: string): string =>
  text.replace(/("[^"]*")( \| "[^"]*")+/g, (union) =>
    union.split(' | ').sort().join(' | '),
  );

function createProgram(): ts.Program {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(COMPONENTS, 'tsconfig.json'),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
  )!;
  const roots = ['war-data-view.ts', 'types-events.ts'];
  return ts.createProgram(
    roots.map((name) => join(FOLDER, name)),
    config.options,
  );
}

/** Names declared in a `static properties` block of the class or a base of it. */
function getReactiveNames(
  checker: ts.TypeChecker,
  element: ts.InterfaceType,
): Set<string> {
  const names = new Set<string>();
  const queue: ts.Type[] = [element];
  while (queue.length) {
    const next = queue.pop()!;
    for (const node of next.getSymbol()?.declarations ?? []) {
      if (!ts.isClassDeclaration(node)) continue;
      for (const member of node.members) {
        if (!ts.isPropertyDeclaration(member)) continue;
        if (member.name.getText() !== 'properties') continue;
        const init = member.initializer;
        if (init && ts.isObjectLiteralExpression(init))
          for (const one of init.properties)
            if (one.name) names.add(one.name.getText());
      }
    }
    if (next.isClassOrInterface()) queue.push(...checker.getBaseTypes(next));
  }
  return names;
}

export function extractReference(): ExtractedEntry[] {
  const program = createProgram();
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(join(FOLDER, 'war-data-view.ts'))!;
  const events = program.getSourceFile(join(FOLDER, 'types-events.ts'))!;
  const getExport = (file: ts.SourceFile, name: string): ts.Symbol =>
    checker
      .getExportsOfModule(checker.getSymbolAtLocation(file)!)
      .find((one) => one.name === name)!;
  const print = (type: ts.Type): string =>
    sortLiterals(checker.typeToString(type, undefined, FORMAT));
  /** A form needs the choices of a union, not the name of its alias. */
  const printParam = (type: ts.Type): string => {
    const value = type.getNonNullableType();
    return value.isUnion() && value.types.every((one) => one.isStringLiteral())
      ? sortLiterals(value.types.map((one) => print(one)).join(' | '))
      : print(value);
  };
  const isOptional = (param: ts.Symbol): boolean => {
    const node = param.valueDeclaration;
    return !!node && ts.isParameter(node) && checker.isOptionalParameter(node);
  };
  const describe = (symbol: ts.Symbol) => {
    const deprecated = symbol
      .getJsDocTags(checker)
      .find((tag) => tag.name === 'deprecated');
    return {
      description: ts
        .displayPartsToString(symbol.getDocumentationComment(checker))
        .replace(/\s+/g, ' ')
        .trim(),
      ...(deprecated && {
        deprecated: ts.displayPartsToString(deprecated.text),
      }),
    };
  };

  const element = checker.getDeclaredTypeOfSymbol(
    getExport(source, 'WarDataView'),
  ) as ts.InterfaceType;
  const reactive = getReactiveNames(checker, element);
  const members = element
    .getProperties()
    .flatMap((symbol): ExtractedEntry[] => {
      const node = symbol.declarations?.[0];
      const file = node?.getSourceFile().fileName;
      if (!node || !file?.includes('/packages/components/src/')) return [];
      if (ts.getCombinedModifierFlags(node) & HIDDEN) return [];
      if (/^[_#]/.test(symbol.name)) return [];
      const type = checker.getTypeOfSymbolAtLocation(symbol, source);
      const calls = type.getNonNullableType().getCallSignatures();
      const isMethod =
        !reactive.has(symbol.name) &&
        calls.length > 0 &&
        !/^on[A-Z]/.test(symbol.name);
      const isReadonly =
        !!(symbol.flags & ts.SymbolFlags.GetAccessor) &&
        !(symbol.flags & ts.SymbolFlags.SetAccessor);
      const lines = calls.map((call) =>
        sortLiterals(checker.signatureToString(call, undefined, FORMAT)),
      );
      const signature = isMethod ? calls[0]! : undefined;
      return [
        {
          ...(signature && {
            params: signature.getParameters().map((param) => ({
              name: param.name,
              type: printParam(
                checker.getTypeOfSymbolAtLocation(param, source),
              ),
              optional: isOptional(param),
            })),
            returns: print(signature.getReturnType()),
          }),
          kind: isMethod ? 'method' : 'option',
          name: symbol.name,
          type: isMethod ? lines.join('\n') : print(type),
          ...describe(symbol),
          ...(isReadonly && { readonly: true }),
        },
      ];
    });

  const details = checker.getDeclaredTypeOfSymbol(
    getExport(events, 'WarDataViewEventDetails'),
  );
  const sent = details.getProperties().map((symbol): ExtractedEntry => ({
    kind: 'event',
    name: `war-${symbol.name}`,
    type: print(checker.getTypeOfSymbolAtLocation(symbol, events)),
    ...describe(symbol),
  }));

  return [...members, ...sent].sort(
    (a, b) =>
      a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name, 'en'),
  );
}
