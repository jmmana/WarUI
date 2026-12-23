/**
 * Descriptors written on the fields of a class, with standard (TC39) or with
 * `experimentalDecorators` decorators. No `reflect-metadata`.
 */
import { DECORATED, METADATA, type Decorated } from './decorated.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyConstraints } from './property-descriptor-types.js';

export { getDecoratedDescriptors } from './decorated.js';

/** What a standard decorator receives, as far as this one reads it. */
interface Context {
  readonly name: string | symbol;
  readonly static?: boolean;
  readonly metadata?: object;
}

/** Fits both kinds: `(prototype, key)` and `(value, context)`. */
export type WarPropertyDecorator = (
  target: unknown,
  context: string | symbol | Context,
) => void;

// Standard decorators only hand out metadata when the symbol exists.
(Symbol as { metadata?: symbol }).metadata ??= METADATA;

function setMeta(
  holder: object,
  key: string,
  meta: WarPropertyDescriptor,
): void {
  if (!Object.hasOwn(holder, DECORATED))
    Object.defineProperty(holder, DECORATED, { value: new Map() });
  const fields = (holder as Record<symbol, Decorated>)[DECORATED]!;
  fields.set(key, { ...fields.get(key), ...meta });
}

/** Writes on the class of the field; static and symbol fields are left out. */
function createDecorator(meta: WarPropertyDescriptor): WarPropertyDecorator {
  return (target, context) => {
    if (typeof context === 'object') {
      const { name, metadata, static: isStatic } = context;
      if (!isStatic && metadata && typeof name === 'string')
        setMeta(metadata, name, meta);
    } else if (typeof context === 'string' && typeof target === 'object')
      setMeta((target as object).constructor, context, meta);
  };
}

/** A decorator from what its arguments say about the field. */
function createFieldDecorator<Args extends unknown[]>(
  getMeta: (...args: Args) => WarPropertyDescriptor,
): (...args: Args) => WarPropertyDecorator {
  return (...args) => createDecorator(getMeta(...args));
}

/** Any field of a descriptor. */
export const WarProperty: (
  meta?: WarPropertyDescriptor,
) => WarPropertyDecorator = createFieldDecorator(
  (meta?: WarPropertyDescriptor) => meta ?? {},
);

/** The category of a field. */
export const WarCategory = createFieldDecorator((category: string) => ({
  category,
}));

/** Leaves a field, also an inherited one, out of the grid. */
export const WarHidden = createFieldDecorator(() => ({ hidden: true }));

/** The constraints of a field. */
export const WarConstraints = createFieldDecorator(
  (constraints: WarPropertyConstraints) => ({ constraints }),
);
