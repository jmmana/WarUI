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
/** The strings of a published union type. */
let published: (alias: string) => string[];

beforeAll(() => {
  const config = ts.getParsedCommandLineOfConfigFile(
    join(FOLDER, '../../../tsconfig.json'),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
  )!;
  const roots = config.fileNames.filter(
    (file) =>
      file.includes('/components/data-view/') && !file.includes('.test.'),
  );
  const program = ts.createProgram(roots, config.options);
  checker = program.getTypeChecker();
  files = program
    .getSourceFiles()
    .filter((file) => file.fileName.includes('/components/data-view/'));
  const { statements } = files.find((file) =>
    file.fileName.endsWith('/types-events.ts'),
  )!;
  const getDeclared = (name: string): ts.Type => {
    const found = statements.find(
      (node): node is ts.InterfaceDeclaration | ts.TypeAliasDeclaration =>
        (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
        node.name.text === name,
    )!;
    return checker.getTypeAtLocation(found.name);
  };
  details = getDeclared('WarDataViewEventDetails');
  published = (alias) => {
    const type = getDeclared(alias);
    const parts = type.isUnion() ? type.types : [type];
    return parts.map((part) => (part as ts.StringLiteralType).value).sort();
  };
}, 120_000);

/** The structure of a type, spelled out, so a change inside a named type shows. */
function getShape(type: ts.Type, depth = 0): string {
  if (type.isUnion())
    return [...new Set(type.types.map((part) => getShape(part, depth)))]
      .sort()
      .join(' | ');
  // An element of the page is named, not spelled out.
  if (
    type
      .getSymbol()
      ?.declarations?.some((node) =>
        node.getSourceFile().fileName.includes('/lib.dom'),
      )
  )
    return checker.typeToString(type);
  // A pair has one member per array method: its name says enough.
  if (checker.isTupleType(type)) return checker.typeToString(type);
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

/** One place that dispatches, with the expressions it takes each part from. */
type Site = {
  name: ts.Expression;
  detail?: ts.Expression;
  cancelable?: ts.Expression;
  at: ts.Node;
};
type Sent = {
  name: string;
  detail?: ts.Expression;
  cancelable: boolean;
  at: string;
};

/** Names the list dispatches that are not events of its public surface. */
const OTHER_EVENTS = ['hydrated', 'input'];

const getOption = (
  options: ts.Expression | undefined,
  key: string,
): ts.Expression | undefined => {
  if (!options || !ts.isObjectLiteralExpression(options)) return undefined;
  for (const property of options.properties) {
    if (property.name?.getText() !== key) continue;
    if (ts.isShorthandPropertyAssignment(property)) return property.name;
    if (ts.isPropertyAssignment(property)) return property.initializer;
  }
  return undefined;
};

/** `new CustomEvent(name, init)` or `x.emit(name, detail, init)`. */
function getSite(node: ts.Node): Site | undefined {
  if (
    ts.isNewExpression(node) &&
    /^(Custom)?Event$/.test(node.expression.getText())
  ) {
    const [name, init] = node.arguments ?? [];
    return (
      name && {
        name,
        detail: getOption(init, 'detail'),
        cancelable: getOption(init, 'cancelable'),
        at: node,
      }
    );
  }
  if (
    !ts.isCallExpression(node) ||
    !ts.isPropertyAccessExpression(node.expression)
  )
    return undefined;
  if (node.expression.name.text !== 'emit') return undefined;
  const [name, detail, init] = node.arguments;
  return (
    name && {
      name,
      detail,
      cancelable: getOption(init, 'cancelable'),
      at: node,
    }
  );
}

/** The function parameter an expression is, when it is one. */
function getParameter(
  expression: ts.Expression | undefined,
): ts.ParameterDeclaration | undefined {
  if (!expression) return undefined;
  let node = expression;
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node))
    node = node.expression;
  if (ts.isBinaryExpression(node)) return getParameter(node.left);
  if (!ts.isIdentifier(node)) return undefined;
  const symbol = ts.isShorthandPropertyAssignment(node.parent)
    ? checker.getShorthandAssignmentValueSymbol(node.parent)
    : checker.getSymbolAtLocation(node);
  const declaration = symbol?.valueDeclaration;
  return declaration && ts.isParameter(declaration) ? declaration : undefined;
}

/** The strings a name can be, when the source alone tells. */
function getNames(expression: ts.Expression): string[] | undefined {
  if (ts.isStringLiteralLike(expression)) return [expression.text];
  if (ts.isConditionalExpression(expression)) {
    const both = [
      getNames(expression.whenTrue),
      getNames(expression.whenFalse),
    ];
    return both[0] && both[1] ? [...both[0], ...both[1]] : undefined;
  }
  if (ts.isTemplateExpression(expression)) {
    let names = [expression.head.text];
    for (const span of expression.templateSpans) {
      const values = getNames(span.expression);
      if (!values) return undefined;
      names = names.flatMap((name) =>
        values.map((value) => name + value + span.literal.text),
      );
    }
    return names;
  }
  const type = checker.getTypeAtLocation(expression);
  const parts = type.isUnion() ? type.types : [type];
  return parts.every((part) => part.isStringLiteral())
    ? parts.map((part) => (part as ts.StringLiteralType).value)
    : undefined;
}

/** Every call of the function that declares a parameter. */
function getCalls(owner: ts.SignatureDeclaration): ts.CallExpression[] {
  const named = ts.isFunctionDeclaration(owner)
    ? owner.name
    : ts.isVariableDeclaration(owner.parent)
      ? owner.parent.name
      : undefined;
  if (!named) return [];
  const target = checker.getSymbolAtLocation(named);
  const calls: ts.CallExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      let symbol = checker.getSymbolAtLocation(node.expression);
      if (symbol && symbol.flags & ts.SymbolFlags.Alias)
        symbol = checker.getAliasedSymbol(symbol);
      if (symbol === target) calls.push(node);
    }
    ts.forEachChild(node, visit);
  };
  files.forEach(visit);
  return calls;
}

const getPlace = (node: ts.Node): string => {
  const source = node.getSourceFile();
  const { line } = source.getLineAndCharacterOfPosition(node.getStart());
  return `${source.fileName.split('/data-view/')[1]}:${line + 1}`;
};

/**
 * What a site dispatches. A helper that takes the name from its caller is
 * followed to every call of it; a name that cannot be told is a problem.
 */
function resolveSite(site: Site, problems: string[], depth = 0): Sent[] {
  const names = getNames(site.name);
  // A helper that only passes the detail on says too little: follow its callers.
  const passed = getParameter(site.detail);
  if (
    names &&
    passed &&
    checker.typeToString(checker.getTypeAtLocation(passed)) === 'object'
  ) {
    const calls = getCalls(passed.parent);
    const at = passed.parent.parameters.indexOf(passed);
    if (calls.length && depth < 4)
      return calls.flatMap((call) =>
        resolveSite(
          { ...site, detail: call.arguments[at], at: call },
          problems,
          depth + 1,
        ),
      );
  }
  if (names) {
    let flag = site.cancelable;
    const byDefault = getParameter(flag)?.initializer;
    if (byDefault) flag = byDefault;
    const cancelable = !!flag && /\btrue\b/.test(flag.getText());
    return names.map((name) => ({
      name,
      detail: site.detail,
      cancelable,
      at: getPlace(site.at),
    }));
  }
  let parameter = getParameter(site.name);
  if (!parameter && ts.isTemplateExpression(site.name))
    parameter = site.name.templateSpans
      .map((span) => getParameter(span.expression))
      .find(Boolean);
  const owner = parameter?.parent;
  // A function called `emit` that hands the name on: its callers are sites.
  if (
    owner &&
    ts.isPropertyAssignment(owner.parent) &&
    owner.parent.name.getText() === 'emit'
  )
    return [];
  const calls = owner && depth < 4 ? getCalls(owner) : [];
  if (!calls.length) {
    problems.push(
      `the event name cannot be told at ${getPlace(site.at)}: ${site.name.getText()}`,
    );
    return [];
  }
  return calls.flatMap((call) => {
    const swap = (
      expression: ts.Expression | undefined,
    ): ts.Expression | undefined => {
      const own = getParameter(expression);
      if (!own || own.parent !== owner) return expression;
      return call.arguments[owner.parameters.indexOf(own)] ?? own.initializer;
    };
    const name = ts.isTemplateExpression(site.name)
      ? undefined
      : swap(site.name);
    const next = {
      detail: swap(site.detail),
      cancelable: swap(site.cancelable),
      at: call,
    };
    if (name) return resolveSite({ ...next, name }, problems, depth + 1);
    // `war-${name}`: fill the template with what this call gives.
    const template = site.name as ts.TemplateExpression;
    const span = template.templateSpans[0]!;
    const values = getNames(swap(span.expression)!);
    if (!values) {
      const inner = swap(span.expression)!;
      return resolveSite({ ...next, name: inner }, problems, depth + 1).map(
        (sent) => ({
          ...sent,
          name: template.head.text + sent.name + span.literal.text,
        }),
      );
    }
    return resolveSite(
      {
        ...next,
        name: values.length === 1 ? swap(span.expression)! : span.expression,
      },
      problems,
      depth + 1,
    ).map((sent) => ({
      ...sent,
      name: template.head.text + sent.name + span.literal.text,
    }));
  });
}

function getSent(problems: string[]): Sent[] {
  const sent: Sent[] = [];
  const visit = (node: ts.Node): void => {
    const site = getSite(node);
    if (site) sent.push(...resolveSite(site, problems));
    ts.forEachChild(node, visit);
  };
  files
    .filter((file) => !/\.test\.|-harness\.|-fixture\./.test(file.fileName))
    .forEach(visit);
  return sent
    .filter((each) => !OTHER_EVENTS.includes(each.name))
    .map((each) => ({ ...each, name: each.name.replace(/^war-/, '') }));
}

describe('data-view event payloads', () => {
  it('every dispatched event is published, and its detail matches', () => {
    const problems: string[] = [];
    const sent = getSent(problems);
    for (const { name, detail, at } of sent) {
      const published = details.getProperty(name);
      if (!published) {
        problems.push(
          `not published: ${name} (${at}) ${detail ? checker.typeToString(checker.getTypeAtLocation(detail)) : 'null'}`,
        );
        continue;
      }
      const wanted = checker.getTypeOfSymbol(published);
      const given = detail
        ? checker.getTypeAtLocation(detail)
        : checker.getNullType();
      if (given.flags & ts.TypeFlags.Any)
        problems.push(`detail is any: ${name} (${at})`);
      else if (!checker.isTypeAssignableTo(given, wanted))
        problems.push(
          `detail does not match: ${name} (${at}) ${checker.typeToString(given)}`,
        );
    }
    expect(problems).toEqual([]);
    const names = new Set(sent.map((each) => each.name));
    const unused = details
      .getProperties()
      .map((property) => property.getName())
      .filter((name) => !names.has(name));
    expect(unused).toEqual([]);
  }, 120_000);

  it('names every cancelable event in WarDataViewCancelableEvent', () => {
    const cancelable = getSent([])
      .filter((each) => each.cancelable)
      .map((each) => `war-${each.name}`);
    expect([...new Set(cancelable)].sort()).toEqual(
      published('WarDataViewCancelableEvent'),
    );
  }, 120_000);

  it('keeps the published shapes', () => {
    const shapes = details
      .getProperties()
      .map(
        (property) =>
          `${property.getName()}: ${getShape(checker.getTypeOfSymbol(property))}`,
      )
      .sort()
      .join('\n');
    // The checker orders a union by what it met first, so sort the literal ones.
    const sortUnion = (union: string): string =>
      union.split(' | ').sort().join(' | ');
    expect(
      shapes.replace(/"[^"]*"(?: \| "[^"]*")+/g, sortUnion),
    ).toMatchSnapshot();
  });
});
