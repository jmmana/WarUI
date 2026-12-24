/**
 * The merged descriptors as WarUI JSON or as a JSON Schema, and back. Import
 * it on its own: a grid that never exports does not download it.
 */
import { getHostDescriptors } from './host-descriptors.js';
import { getDeepMerged } from './merge-descriptors.js';
import { getInferredSource } from './merge-sources.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorEntry,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export interface WarPropertyExportOptions {
  /** Keeps functions as they are; the result is then not JSON. */
  readonly includeFunctions?: boolean;
  /** `false` leaves `x-war-editor`, `-category` and `-order` out of a schema. */
  readonly extensions?: boolean;
}

export interface WarPropertyExport<T> {
  readonly output: T;
  /** What could not be written. */
  readonly warnings: readonly string[];
}

export interface WarPropertyDescriptorFile {
  readonly version: 1;
  /** Only these keys get a row, in this order; else every key of the object. */
  readonly list?: boolean;
  readonly descriptors: readonly WarPropertyDescriptorEntry[];
}

export interface Walk {
  readonly options: WarPropertyExportOptions;
  readonly warnings: string[];
  readonly above: Set<object>;
}

/** A copy with the keys sorted, dates marked and functions left out. */
export function formatValue(walk: Walk, value: unknown, path: string): unknown {
  if (typeof value === 'function' && !walk.options.includeFunctions) {
    walk.warnings.push(`${path}: a function cannot be exported`);
    return undefined;
  }
  if (value instanceof Date) return { $date: value.toJSON() };
  if (typeof value !== 'object' || value === null) return value;
  if (walk.above.has(value)) {
    walk.warnings.push(`${path}: a cycle cannot be exported`);
    return undefined;
  }
  walk.above.add(value);
  const source = value as Record<string, unknown>;
  const copy = Array.isArray(value)
    ? value.map((one, i) => formatValue(walk, one, `${path}[${i}]`))
    : Object.fromEntries(
        Object.keys(source)
          .sort()
          .flatMap((key) => {
            const one = formatValue(walk, source[key], `${path}.${key}`);
            return one === undefined ? [] : [[key, one]];
          }),
      );
  walk.above.delete(value);
  return copy;
}

/** The descriptor of each row of the grid, in its order, inferred ones too. */
export function getEntries(
  host: WarPropertyGrid,
): [string, WarPropertyDescriptor][] {
  const { map = {}, keys } = getHostDescriptors(host);
  const target = host.value ?? host.heldValue ?? host.objects?.[0];
  const inferred =
    host.inferDescriptors === false
      ? new Map<string, WarPropertyDescriptor>()
      : getInferredSource(target);
  const all =
    keys && !host.inferDescriptors
      ? keys
      : [...new Set([...(keys ?? inferred.keys()), ...Object.keys(map)])];
  return all.map((key) => {
    const given = Object.hasOwn(map, key) ? map[key] : undefined;
    const merged = getDeepMerged(inferred.get(key) ?? {}, { ...given });
    return [key, merged as WarPropertyDescriptor];
  });
}

/** The descriptors of a grid as WarUI JSON. */
export function getExportedDescriptors(
  host: WarPropertyGrid,
  options: WarPropertyExportOptions = {},
): WarPropertyExport<WarPropertyDescriptorFile> {
  const walk: Walk = { options, warnings: [], above: new Set() };
  const descriptors = getEntries(host).map(([key, descriptor]) => ({
    ...(formatValue(walk, descriptor, key) as object),
    key,
  }));
  const list = Boolean(getHostDescriptors(host).keys);
  return {
    output: { version: 1, list, descriptors },
    warnings: walk.warnings,
  };
}

/** The public name of `getExportedDescriptors`. */
export { getExportedDescriptors as exportDescriptors };
