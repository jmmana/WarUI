// Which way each named type flows: written by callers, read by them, or both.
import ts from 'typescript';
import { getFunction, isPlainObject } from './text.mjs';
import { reverse } from './values.mjs';

/** Notes `direction` on every named type reached from `type`. */
export function markUses(checker, type, direction, uses, seen = new Set()) {
  const key = `${type.id}:${direction}`;
  if (seen.has(key)) return;
  seen.add(key);
  const symbol = type.aliasSymbol ?? type.symbol;
  if (symbol) {
    const found = uses.get(symbol.name) ?? new Set();
    uses.set(symbol.name, found.add(direction));
  }
  const walk = (next, way = direction) =>
    markUses(checker, next, way, uses, seen);
  if (type.isUnion() || type.isIntersection())
    return type.types.forEach((part) => walk(part));
  const signature = getFunction(type);
  if (signature) {
    for (const parameter of signature.parameters)
      walk(checker.getTypeOfSymbol(parameter), reverse(direction));
    return walk(signature.getReturnType());
  }
  if (isPlainObject(type))
    return type
      .getProperties()
      .forEach((member) => walk(checker.getTypeOfSymbol(member)));
  if (type.flags & ts.TypeFlags.Object)
    checker.getTypeArguments(type).forEach((item) => walk(item));
}

export function getDirection(uses, name) {
  const found = uses.get(name);
  if (!found) return 'input';
  const isRead = found.has('output') || found.has('both');
  const isWritten = found.has('input') || found.has('both');
  return isRead && isWritten ? 'both' : isRead ? 'output' : 'input';
}
