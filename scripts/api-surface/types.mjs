// Turns the public members of classes and the exported types into entries.
import ts from 'typescript';
import { isPlainObject } from './text.mjs';
import { getDirection, markUses } from './uses.mjs';
import {
  addMembers,
  createContext,
  describeAlias,
  describeParameters,
  describeSignature,
  describeValue,
  isExperimental,
} from './values.mjs';

function isHidden(node) {
  const flags = ts.getCombinedModifierFlags(node);
  return (
    flags & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected) ||
    flags & ts.ModifierFlags.Static ||
    (node.name && ts.isPrivateIdentifier(node.name))
  );
}

function describeProperty(context, property, name, fallback) {
  const node = property.valueDeclaration ?? property.declarations[0];
  const isReadonly =
    ts.isGetAccessor(node) && !property.declarations.some(ts.isSetAccessor);
  const direction = isReadonly ? 'output' : 'input';
  const value = context.checker.getTypeOfSymbol(property);
  return {
    entry: {
      kind: 'property',
      ...describeValue(context, value, { name, direction }),
      optional: false,
      direction,
      ...(fallback !== undefined && { default: fallback }),
    },
    value,
    direction,
  };
}

/** One entry per public property and method of a class. */
export function describeMembers(checker, type, options) {
  const { owner, isPublic, defaults, uses } = options;
  const entries = {};
  const context = createContext(checker, entries);
  for (const property of checker.getPropertiesOfType(type)) {
    const node = property.valueDeclaration ?? property.declarations?.[0];
    if (!node || isHidden(node) || isExperimental(property)) continue;
    if (property.name.startsWith('__') || !isPublic(property, node)) continue;
    const value = checker.getTypeOfSymbol(property);
    const [signature] = value.getCallSignatures();
    if (ts.isMethodDeclaration(node) && signature) {
      const name = `method:${owner}.${property.name}`;
      entries[name] = describeSignature(context, signature, name);
      for (const parameter of signature.parameters)
        markUses(checker, checker.getTypeOfSymbol(parameter), 'input', uses);
      markUses(checker, signature.getReturnType(), 'output', uses);
      continue;
    }
    const name = `property:${owner}.${property.name}`;
    const found = describeProperty(
      context,
      property,
      name,
      defaults.get(property.name),
    );
    entries[name] = found.entry;
    markUses(checker, found.value, found.direction, uses);
  }
  return entries;
}

function describeType(context, type, path, direction) {
  const isObject =
    isPlainObject(type) ||
    (type.flags & ts.TypeFlags.Object && !type.getCallSignatures().length);
  const [signature] = type.isUnion() ? [] : type.getCallSignatures();
  const base = { kind: 'type', optional: false, direction };
  if (isObject) {
    context.entries[path] = { ...base, type: ['object'] };
    context.open.add(type);
    addMembers(context, type, { name: path, direction, depth: 0 });
    context.open.delete(type);
    return;
  }
  if (!signature) {
    context.entries[path] = { ...base, type: describeAlias(context, type) };
    return;
  }
  const place = {
    name: path,
    direction: direction === 'input' ? 'output' : 'input',
  };
  context.entries[path] = {
    ...base,
    type: ['function'],
    parameters: describeParameters(context, signature, place),
    returns: describeValue(context, signature.getReturnType(), {
      name: `${path}=>`,
      direction,
    }).type,
  };
}

const isExportedType = (symbol) =>
  symbol.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias) &&
  // An interface merged with a class is that class, already described.
  !(symbol.flags & ts.SymbolFlags.Class) &&
  !isExperimental(symbol);

/** The exported types; those named in `recipes` are saved data. */
export function describeTypes(checker, exported, uses, recipes) {
  const entries = {};
  const context = createContext(checker, entries);
  const found = exported
    .filter(({ symbol }) => isExportedType(symbol))
    .map(({ name, symbol }) => ({
      name,
      type: checker.getDeclaredTypeOfSymbol(symbol),
      declared: symbol.name,
    }));
  // A type used only inside another exported one flows the same way.
  for (const { type, declared } of found)
    for (const way of uses.get(declared) ?? [])
      markUses(checker, type, way, uses);
  for (const { name, type, declared } of found) {
    const isRecipe = recipes.includes(name);
    // Old saved data is read by new versions: a recipe is always an input.
    const direction = isRecipe ? 'input' : getDirection(uses, declared);
    const path = `${isRecipe ? 'recipe' : 'type'}:${name}`;
    describeType(context, type, path, direction);
  }
  return entries;
}
