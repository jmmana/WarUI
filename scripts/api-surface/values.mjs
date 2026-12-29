// Describes one value: its parts, and as entries of their own the members of
// the objects and the functions it holds.
import ts from 'typescript';
import {
  getFunction,
  isOptionalSymbol,
  isPlainObject,
  writeParts,
  writeType,
} from './text.mjs';

const DEPTH = 8;

export const reverse = (direction) =>
  ({ input: 'output', output: 'input' })[direction] ?? 'both';

export const isExperimental = (symbol) =>
  symbol.getJsDocTags().some((tag) => tag.name === 'experimental');

/** `true & { … }` comes from intersecting unions and no value can have it. */
const isImpossible = (part) =>
  part.isIntersection() &&
  part.types.some((t) => t.flags & ts.TypeFlags.BooleanLiteral);

const getParts = (type, isOptional) =>
  (type.isUnion() ? type.types : [type]).filter(
    (part) =>
      !(isOptional && part.flags & ts.TypeFlags.Undefined) &&
      !isImpossible(part),
  );

/** The object a part holds: alone, in a list, in a record or behind a promise. */
function findObject(checker, part) {
  const wrap = (item, open, close) =>
    item && isPlainObject(item)
      ? { type: item, text: `${open}object${close}` }
      : undefined;
  if (checker.isArrayType(part))
    return wrap(checker.getTypeArguments(part)[0], '', '[]');
  if (isPlainObject(part)) return wrap(part, '', '');
  const index = checker.getIndexTypeOfType(part, ts.IndexKind.String);
  return part.getProperties?.().length
    ? undefined
    : wrap(index, 'Record<string, ', '>');
}

/** Parameters of a method or callback; their objects become entries. */
export function describeParameters(context, signature, place) {
  const { checker } = context;
  return signature.parameters.map((parameter, at) => {
    const node = parameter.valueDeclaration;
    const optional = Boolean(
      node.questionToken || node.initializer || node.dotDotDotToken,
    );
    const value = checker.getTypeOfSymbol(parameter);
    const name = `${place.name}(${at + 1})`;
    const { type } = describeValue(context, value, {
      ...place,
      name,
      optional,
    });
    return { type, optional };
  });
}

/**
 * The parts of a value's type. An object is listed member by member under
 * `name`; a single function is described by its parameters and result.
 */
export function describeValue(context, value, place) {
  const { name, optional = false, direction, depth = 0 } = place;
  const { checker } = context;
  const parts = getParts(value, optional);
  const found = new Map(parts.map((part) => [part, findObject(checker, part)]));
  // `X | X[]` holds one object: its members are listed once.
  const objects = new Set(parts.flatMap((p) => found.get(p)?.type ?? []));
  const functions = parts.filter(getFunction);
  const texts = [];
  const described = {};
  for (const part of parts) {
    const isDeeper = depth < DEPTH && !context.open.has(part);
    const object = objects.size === 1 ? found.get(part) : undefined;
    if (part.symbol?.name === 'Promise') {
      const [argument] = checker.getTypeArguments(part);
      const inner = describeValue(context, argument, {
        ...place,
        optional: false,
      });
      texts.push(`Promise<${inner.type.join(' | ')}>`);
    } else if (object) {
      texts.push(object.text);
      // A type inside itself is listed once.
      if (depth >= DEPTH || context.open.has(object.type)) continue;
      context.open.add(object.type);
      addMembers(context, object.type, { name, direction, depth: depth + 1 });
      context.open.delete(object.type);
    } else if (functions.length === 1 && part === functions[0]) {
      texts.push('function');
      if (isDeeper)
        Object.assign(described, describeCallback(context, part, place));
    } else
      texts.push(
        part.flags & ts.TypeFlags.BooleanLiteral
          ? checker.typeToString(part)
          : writeType(context, part),
      );
  }
  return { type: [...new Set(texts)].sort(), ...described };
}

/** The parameters and result of a function held by a value. */
function describeCallback(context, type, { name, direction, depth = 0 }) {
  const signature = getFunction(type);
  const inner = { name, depth: depth + 1 };
  return {
    parameters: describeParameters(context, signature, {
      ...inner,
      direction: reverse(direction),
    }),
    returns: describeValue(context, signature.getReturnType(), {
      ...inner,
      name: `${name}=>`,
      direction,
    }).type,
  };
}

/** One entry per member of an object type, under `place.name`. */
export function addMembers(context, type, place) {
  const { checker, entries } = context;
  for (const property of checker.getPropertiesOfType(type)) {
    const node = property.valueDeclaration ?? property.declarations?.[0];
    const isLib = node?.getSourceFile().fileName.includes('/typescript/lib/');
    if (!node || isLib || isExperimental(property)) continue;
    const optional = isOptionalSymbol(property);
    const name = `${place.name}.${property.name}`;
    const value = checker.getTypeOfSymbol(property);
    entries[name] = {
      kind: 'member',
      ...describeValue(context, value, { ...place, name, optional }),
      optional,
      direction: place.direction,
    };
  }
}

/** A method, or an exported function type. */
export function describeSignature(context, signature, name) {
  const place = { name, direction: 'input' };
  const result = describeValue(context, signature.getReturnType(), {
    name: `${name}=>`,
    direction: 'output',
  });
  return {
    kind: 'method',
    parameters: describeParameters(context, signature, place),
    type: result.type,
    optional: false,
    direction: 'output',
  };
}

export const createContext = (checker, entries) => ({
  checker,
  entries,
  open: new Set(),
  stack: new Set(),
});

export const describeAlias = (context, type) =>
  type.isUnion() ? writeParts(context, type) : [writeType(context, type)];
