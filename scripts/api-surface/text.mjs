// Writes a type from its structure: the order of unions, intersections and
// members is never a difference, and neither is the name given to an object.
import ts from 'typescript';

const FORMAT =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType;
const MAX_DEPTH = 6;

export const isOptionalSymbol = (symbol) =>
  Boolean(symbol.flags & ts.SymbolFlags.Optional);

const isOwnNode = (node) => {
  const file = node.getSourceFile().fileName;
  return !file.includes('/node_modules/') && !/\/lib\.[^/]*\.d\.ts$/.test(file);
};

/**
 * An object whose members this repository declares, named or written in place:
 * not a class, a function, or a type of the platform or of a dependency.
 */
export function isPlainObject(type) {
  if (type.isIntersection()) return type.types.every(isPlainObject);
  if (!(type.flags & ts.TypeFlags.Object)) return false;
  if (type.symbol?.flags & ts.SymbolFlags.Class) return false;
  if (type.getCallSignatures().length) return false;
  const members = type.getProperties();
  return (
    members.length > 0 &&
    members.every((member) => member.declarations?.every(isOwnNode) ?? true)
  );
}

/** The one signature of a function type. */
export function getFunction(type) {
  if (!(type.flags & ts.TypeFlags.Object)) return undefined;
  const signatures = type.getCallSignatures();
  const isOwn =
    signatures[0]?.declaration && isOwnNode(signatures[0].declaration);
  return signatures.length === 1 && isOwn ? signatures[0] : undefined;
}

const writeName = (checker, type) =>
  checker
    .typeToString(type, undefined, FORMAT)
    .replace(/import\("[^"]+"\)\./g, '');

const sortUnique = (texts) => [...new Set(texts)].sort();

/** `(A, ?B) => R`, with the parameter names left out. */
function writeFunction(context, signature) {
  const parameters = signature.parameters.map((parameter) => {
    const node = parameter.valueDeclaration;
    const mark = node?.questionToken ? '?' : node?.dotDotDotToken ? '...' : '';
    const type = context.checker.getTypeOfSymbol(parameter);
    return `${mark}${writeType(context, type)}`;
  });
  const result = writeType(context, signature.getReturnType());
  return `(${parameters.join(', ')}) => ${result}`;
}

function writeObject(context, type) {
  const members = type.getProperties().map((property) => {
    const optional = isOptionalSymbol(property);
    const value = context.checker.getTypeOfSymbol(property);
    const text = writeParts(context, value, optional).join(' | ');
    return `${property.name}${optional ? '?' : ''}: ${text}`;
  });
  return `{ ${members.sort().join('; ')} }`;
}

function writeList(context, type) {
  const { checker } = context;
  const items = checker.getTypeArguments(type);
  if (checker.isTupleType(type))
    return `[${items.map((item) => writeType(context, item)).join(', ')}]`;
  const item = writeType(context, items[0]);
  const wrapped = /^[^{(<[]*[|&]|=>/.test(item) ? `(${item})` : item;
  const isReadonly = type.symbol?.name === 'ReadonlyArray';
  return `${isReadonly ? 'readonly ' : ''}${wrapped}[]`;
}

function writeStructure(context, type) {
  const { checker } = context;
  if (type.isUnion()) return writeParts(context, type).join(' | ');
  if (checker.isArrayType(type) || checker.isTupleType(type))
    return writeList(context, type);
  const signature = getFunction(type);
  if (signature) return writeFunction(context, signature);
  if (isPlainObject(type)) return writeObject(context, type);
  if (type.isIntersection())
    return sortUnique(type.types.map((t) => writeType(context, t))).join(' & ');
  const items = type.aliasSymbol
    ? type.aliasTypeArguments
    : type.flags & ts.TypeFlags.Object && checker.getTypeArguments(type);
  const symbol = type.aliasSymbol ?? type.symbol;
  if (!items?.length || !symbol) return writeName(checker, type);
  const inner = items.map((item) => writeType(context, item));
  return `${symbol.name}<${inner.join(', ')}>`;
}

/** The canonical text of one type; a type that contains itself keeps its name. */
export function writeType(context, type) {
  const { checker, stack } = context;
  if (type.flags & ts.TypeFlags.Boolean) return 'boolean';
  if (stack.has(type) || stack.size >= MAX_DEPTH)
    return writeName(checker, type);
  stack.add(type);
  const text = writeStructure(context, type);
  stack.delete(type);
  return text;
}

/** The parts of a union, sorted; `undefined` is not a part of an optional value. */
export function writeParts(context, type, isOptional = false) {
  const parts = (type.isUnion() ? type.types : [type]).filter(
    (part) =>
      !(
        part.isIntersection() &&
        part.types.some((t) => t.flags & ts.TypeFlags.BooleanLiteral)
      ),
  );
  return sortUnique(
    parts
      .filter((part) => !(isOptional && part.flags & ts.TypeFlags.Undefined))
      .map((part) => writeType(context, part)),
  );
}

/** `detail` of an `@fires` tag, which is only text, in the same canonical order. */
export function writeDetail(text) {
  const file = ts.createSourceFile(
    'd.ts',
    `type D = ${text};`,
    ts.ScriptTarget.Latest,
    true,
  );
  const write = (node) => {
    if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
      const joint = ts.isUnionTypeNode(node) ? ' | ' : ' & ';
      return sortUnique(node.types.map(write)).join(joint);
    }
    if (ts.isTypeLiteralNode(node)) {
      const members = node.members.map((m) =>
        ts.isPropertySignature(m) && m.type
          ? `${m.name.getText()}${m.questionToken ? '?' : ''}: ${write(m.type)}`
          : m.getText().replace(/[;,]$/, ''),
      );
      return `{ ${members.sort().join('; ')} }`;
    }
    return node.getText().replace(/\s+/g, ' ');
  };
  const [statement] = file.statements;
  return statement && ts.isTypeAliasDeclaration(statement)
    ? write(statement.type)
    : text;
}
