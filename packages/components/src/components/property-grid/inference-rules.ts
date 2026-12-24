/** `inferenceRules` and `descriptorOverrides`: steering what is inferred. */
import { formatName } from './property-infer.js';
import { resolveKey } from './object-path.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when the whole key matches a glob: `*` any run, `?` one character. */
function isGlobMatch(key: string, glob: string): boolean {
  const source = glob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${source}$`, 'u').test(key);
}

/** Whether `include` and `exclude` let an inferred key in; exclude wins. */
export function isIncluded(host: WarPropertyGrid, key: string): boolean {
  const { include, exclude } = host.inferenceRules ?? {};
  const name = String(resolveKey(key));
  const matches = (glob: string) => isGlobMatch(name, glob);
  if (exclude && [exclude].flat().some(matches)) return false;
  return !include || [include].flat().some(matches);
}

/** The label of a key without one, as `labelStrategy` says. */
export function formatLabel(
  host: WarPropertyGrid,
  key: string,
  path: readonly string[],
): string {
  const strategy = host.inferenceRules?.labelStrategy;
  if (typeof strategy === 'function')
    return strategy(key, path) || formatName(key);
  if (strategy === 'raw') return String(resolveKey(key));
  const name = formatName(key);
  return strategy === 'title'
    ? name.replace(/(^|\s)(\p{Ll})/gu, (all) => all.toUpperCase())
    : name;
}

/** The first word of a camelCase or snake_case key. */
const getPrefix = (key: string): string =>
  /^\p{Ll}+/u.exec(key.replace(/^_+/, ''))?.[0] ?? '';

/** The category `categoryStrategy` gives; `prefix` needs two keys alike. */
function getCategory(
  host: WarPropertyGrid,
  key: string,
  path: readonly string[],
  siblings: readonly object[],
): string | undefined {
  const strategy = host.inferenceRules?.categoryStrategy;
  if (typeof strategy === 'function') return strategy(key, path);
  const prefix = strategy === 'prefix' ? getPrefix(key) : '';
  if (!prefix) return undefined;
  const alike = Object.keys(siblings[0] ?? {}).filter(
    (other) => getPrefix(other) === prefix,
  );
  return alike.length > 1
    ? prefix[0]!.toUpperCase() + prefix.slice(1)
    : undefined;
}

/** A descriptor with the override of its path, field by field. */
export function getOverridden(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
): WarPropertyDescriptor {
  const overrides = host.descriptorOverrides;
  const key = path.join('.');
  return overrides && Object.hasOwn(overrides, key)
    ? { ...descriptor, ...overrides[key] }
    : descriptor;
}

/** The descriptor of a row, after the category rule and the override. */
export function getRuled(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  siblings: readonly object[],
): WarPropertyDescriptor {
  // Only the top rows go under headings.
  const category =
    descriptor.category === undefined && path.length === 1
      ? getCategory(host, path[0]!, path, siblings)
      : undefined;
  return getOverridden(
    host,
    path,
    category ? { ...descriptor, category } : descriptor,
  );
}
