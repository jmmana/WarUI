// Turns declared TypeScript types into the plain entries of a snapshot.
import ts from 'typescript';

const FORMAT =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType;

const isExperimental = (symbol) =>
  symbol.getJsDocTags().some((tag) => tag.name === 'experimental');

/** The parts of a union, sorted, so that their order is not a change. */
function getTypeParts(checker, type, isOptional = false) {
  const parts = type.isUnion() ? type.types : [type];
  const names = parts
    .filter((part) => !(isOptional && part.flags & ts.TypeFlags.Undefined))
    .map((part) =>
      checker
        .typeToString(part, undefined, FORMAT)
        .replace(/import\("[^"]+"\)\./g, ''),
    );
  return [...new Set(names)].sort();
}

function describeSignature(checker, signature) {
  return {
    kind: 'method',
    parameters: signature.parameters.map((parameter) => {
      const node = parameter.valueDeclaration;
      const optional = Boolean(
        node.questionToken || node.initializer || node.dotDotDotToken,
      );
      const type = checker.getTypeOfSymbol(parameter);
      return { type: getTypeParts(checker, type, optional), optional };
    }),
    type: getTypeParts(checker, signature.getReturnType()),
    optional: false,
    direction: 'output',
  };
}

function isHidden(node) {
  const flags = ts.getCombinedModifierFlags(node);
  return (
    flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected) ||
    flags & ts.ModifierFlags.Static ||
    (node.name && ts.isPrivateIdentifier(node.name))
  );
}

/** One entry per public property and method of a class. */
export function describeMembers(checker, type, { owner, isPublic, defaults }) {
  const entries = {};
  for (const property of checker.getPropertiesOfType(type)) {
    const node = property.valueDeclaration ?? property.declarations?.[0];
    if (!node || isHidden(node) || isExperimental(property)) continue;
    if (property.name.startsWith('__') || !isPublic(property, node)) continue;
    const value = checker.getTypeOfSymbol(property);
    const isMethod = ts.isMethodDeclaration(node);
    const [signature] = value.getCallSignatures();
    if (isMethod && signature) {
      entries[`method:${owner}.${property.name}`] = describeSignature(
        checker,
        signature,
      );
      continue;
    }
    const isReadonly =
      ts.isGetAccessor(node) && !property.declarations.some(ts.isSetAccessor);
    const fallback = defaults.get(property.name);
    entries[`property:${owner}.${property.name}`] = {
      kind: 'property',
      type: getTypeParts(checker, value),
      optional: false,
      direction: isReadonly ? 'output' : 'input',
      ...(fallback !== undefined && { default: fallback }),
    };
  }
  return entries;
}

/** Whether callers write values of a type, read them, or both. */
function getDirection(name, entries, parts = []) {
  const word = new RegExp(`\\b${name}\\b`);
  // A union alias is often written out, so its parts name it too.
  const names = (type) =>
    word.test(type.join()) ||
    (parts.length > 1 && parts.every((part) => type.includes(part)));
  const used = Object.values(entries).flatMap((entry) => [
    ...(names(entry.type)
      ? entry.direction === 'both'
        ? ['input', 'output']
        : [entry.direction]
      : []),
    ...(entry.parameters?.some((p) => names(p.type)) ? ['input'] : []),
  ]);
  const isRead = used.includes('output');
  const isWritten = used.includes('input');
  return isRead && isWritten ? 'both' : isRead ? 'output' : 'input';
}

const getObjectType = (checker, type) => {
  const whole = checker.getNonNullableType(type);
  const [first] = whole.isUnion() ? [] : [whole];
  if (!first) return undefined;
  const item = checker.isArrayType(first)
    ? checker.getTypeArguments(first)[0]
    : first;
  return item && !item.isUnion() && item.flags & ts.TypeFlags.Object
    ? item
    : undefined;
};

/** Adds the members of an object type; `depth` follows the objects inside it. */
function addTypeMembers(checker, type, path, direction, depth, entries) {
  for (const property of checker.getPropertiesOfType(type)) {
    const node = property.valueDeclaration ?? property.declarations?.[0];
    const isOwn =
      node && !node.getSourceFile().fileName.includes('typescript/');
    if (!isOwn || isExperimental(property)) continue;
    const value = checker.getTypeOfSymbol(property);
    const optional = Boolean(property.flags & ts.SymbolFlags.Optional);
    const name = `${path}.${property.name}`;
    entries[name] = {
      kind: 'member',
      type: getTypeParts(checker, value, optional),
      optional,
      direction,
    };
    const inner = depth > 0 ? getObjectType(checker, value) : undefined;
    if (inner)
      addTypeMembers(checker, inner, name, direction, depth - 1, entries);
  }
}

/** A type used only inside another one, say an error code, flows the same way. */
function syncDirections(entries, used) {
  const names = Object.keys(entries).filter(
    (name) => name.startsWith('type:') && !name.includes('.'),
  );
  const known = { ...used, ...entries };
  for (const name of names) {
    const short = name.slice('type:'.length);
    const others = Object.entries(known).filter(
      ([other]) => other !== name && !other.startsWith(`${name}.`),
    );
    const direction = getDirection(
      short,
      Object.fromEntries(others),
      entries[name].type,
    );
    for (const [key, entry] of Object.entries(entries))
      if (key === name || key.startsWith(`${name}.`))
        entry.direction = direction;
  }
  return entries;
}

/** The exported types; those named in `recipes` are followed all the way down. */
export function describeTypes(checker, exported, used, recipes) {
  const entries = {};
  for (const { name, symbol } of exported) {
    const isType =
      symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias);
    // An interface merged with a class is that class, already described.
    const isClass = symbol.flags & ts.SymbolFlags.Class;
    if (!isType || isClass || isExperimental(symbol)) continue;
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    const isRecipe = recipes.includes(name);
    // Old saved data is read by new versions: a recipe is always an input.
    const direction = isRecipe ? 'input' : getDirection(name, used);
    const prefix = isRecipe ? 'recipe' : 'type';
    const isObject =
      type.flags & ts.TypeFlags.Object && !type.getCallSignatures().length;
    entries[`${prefix}:${name}`] = {
      kind: 'type',
      type: isObject ? ['object'] : getTypeParts(checker, type),
      optional: false,
      direction,
    };
    if (isObject)
      addTypeMembers(
        checker,
        type,
        `${prefix}:${name}`,
        direction,
        isRecipe ? 4 : 0,
        entries,
      );
  }
  return syncDirections(entries, used);
}
