/** What a property is, from its value and its descriptor. */
import { isEditableObject, resolveKey } from './object-path.js';
import { isMapToken, resolveMapKey } from './builtins.js';
import type {
  WarPropertyDescriptor,
  WarPropertyType,
} from './property-grid-types.js';

const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The editor type a value suggests when no descriptor names one. */
export function resolveInferredType(
  value: unknown,
  semantic = true,
): WarPropertyType {
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  if (value instanceof Date) return 'date';
  if (Array.isArray(value)) return 'array';
  if (isEditableObject(value)) return 'object';
  if (typeof value !== 'string') return 'text';
  if (semantic && HEX_COLOR.test(value)) return 'color';
  if (semantic && ISO_DATE.test(value)) return 'date';
  return value.includes('\n') ? 'multiline' : 'text';
}

/** The type of a property: declared, implied by the descriptor, or inferred. */
export function resolveType(
  descriptor: WarPropertyDescriptor,
  value: unknown,
  semantic?: boolean,
): string {
  if (descriptor.type) return descriptor.type;
  if (typeof descriptor.editor === 'function') return 'custom';
  if (descriptor.options) return 'select';
  if (descriptor.properties) return 'object';
  if (descriptor.items) return 'array';
  return resolveInferredType(value, semantic);
}

/** True for values shown as text that cannot be typed back. */
export const isOpaque = (value: unknown): boolean =>
  typeof value === 'function' ||
  typeof value === 'symbol' ||
  typeof value === 'bigint' ||
  (typeof value === 'object' &&
    !(value instanceof RegExp) &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !isEditableObject(value));

/** A readable label from a key: `firstName` becomes `First name`. */
export function formatKey(key: string): string {
  if (!key) return '""';
  if (/\s|\.|^__/.test(key)) return key;
  const words = key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim()
    .split(' ')
    .map((word) => (/^[A-Z\d]{2,}$/.test(word) ? word : word.toLowerCase()));
  const text = words.join(' ');
  return text ? text[0]!.toUpperCase() + text.slice(1) : key;
}

/** The accessor a key names on the object or its class, when it is one. */
export function resolveAccessor(
  target: object,
  key: string,
): PropertyDescriptor | undefined {
  const real = resolveKey(key);
  for (
    let node: object | null = target;
    node && node !== Object.prototype;
    node = Object.getPrototypeOf(node) as object | null
  ) {
    const field = Object.getOwnPropertyDescriptor(node, real);
    if (field) return field.get || field.set ? field : undefined;
  }
  return undefined;
}

export { getKeys } from './discovery.js';

/** True when the key names a getter without a setter on the object's class. */
export function isGetterOnly(target: object, key: string): boolean {
  const field = resolveAccessor(target, key);
  return field?.get !== undefined && !field.set;
}

/** A readable name of a key; a symbol shows as `Symbol(description)`. */
export function formatName(key: string): string {
  if (isMapToken(key)) {
    const real = resolveMapKey(key);
    return real !== null && typeof real === 'object'
      ? '(object key)'
      : String(real);
  }
  const real = resolveKey(key);
  return typeof real === 'symbol' ? real.toString() : formatKey(key);
}

/** A primitive or a date as text; objects and empty values give nothing. */
export function formatScalar(value: unknown): string {
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  switch (typeof value) {
    case 'string':
      return value;
    case 'number':
    case 'boolean':
    case 'bigint':
    case 'symbol':
      return value.toString();
    default:
      return '';
  }
}
