/** Values to JSON-safe data with tagged types, and back. */
import { isBlockedKey } from '../../base/object-path.js';
import { formSerializers } from './form-serializers.js';

const isPlain = (value: object): boolean => {
  const prototype = Object.getPrototypeOf(value) as object | null;
  return prototype === null || Object.getPrototypeOf(prototype) === null;
};

const createTag = ($type: string, value?: unknown) => ({ $type, value });

function formatSimpleValue(value: unknown): unknown {
  if (value === undefined) return createTag('undefined');
  if (typeof value === 'bigint') return createTag('BigInt', String(value));
  if (typeof value === 'number' && !Number.isFinite(value))
    return createTag('Number', String(value));
  if (value === null || ['string', 'number', 'boolean'].includes(typeof value))
    return value;
  if (value instanceof Date)
    return createTag(
      'Date',
      Number.isNaN(value.getTime()) ? null : value.toISOString(),
    );
  return undefined;
}

/** `seen` holds the objects above this one, so a circle is found. */
export function formatFormValue(
  value: unknown,
  seen = new Set<object>(),
): unknown {
  for (const [name, serializer] of formSerializers)
    if (serializer.test(value))
      return createTag(name, serializer.serialize(value as never));
  const simple = formatSimpleValue(value);
  if (simple !== undefined) return simple;
  const node = value as object;
  if (seen.has(node)) throw new Error('a circular value cannot be exported');
  seen.add(node);
  const next = (child: unknown) => formatFormValue(child, seen);
  let result: unknown;
  if (Array.isArray(node)) result = node.map(next);
  else if (node instanceof Map) result = createTag('Map', [...node].map(next));
  else if (node instanceof Set) result = createTag('Set', [...node].map(next));
  else if (isPlain(node)) {
    const entries = Object.entries(node).map(([key, child]) => [
      key,
      next(child),
    ]);
    result = Object.hasOwn(node, '$type')
      ? createTag('Object', entries)
      : Object.fromEntries(entries);
  } else throw new Error(`a ${node.constructor.name} value cannot be exported`);
  seen.delete(node);
  return result;
}

const createObject = (entries: [string, unknown][]) =>
  Object.fromEntries(
    entries
      .filter(([key]) => !isBlockedKey(key))
      .map(([key, child]) => [key, parseFormValue(child)]),
  );

const DECODERS: Readonly<Record<string, (value: never) => unknown>> = {
  undefined: () => undefined,
  BigInt: (value: string) => BigInt(value),
  Number: (value: string) => Number(value),
  Date: (value: string | null) => new Date(value ?? Number.NaN),
  Map: (value: unknown[]) =>
    new Map(value.map((entry) => parseFormValue(entry) as [unknown, unknown])),
  Set: (value: unknown[]) => new Set(value.map(parseFormValue)),
  Object: createObject,
};

/** Tagged JSON data back to values; an unknown type throws. */
export function parseFormValue(data: unknown): unknown {
  if (Array.isArray(data)) return data.map(parseFormValue);
  if (typeof data !== 'object' || data === null) return data;
  if (!Object.hasOwn(data, '$type')) return createObject(Object.entries(data));
  const { $type, value } = data as { $type: string; value: never };
  const custom = formSerializers.get($type);
  if (custom) return custom.deserialize(value);
  if (!Object.hasOwn(DECODERS, $type))
    throw new Error(`unknown type "${$type}"`);
  return DECODERS[$type]!(value);
}
