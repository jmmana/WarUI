/**
 * What a schema says for one value: `$ref` followed, `allOf` joined, the
 * branch of `oneOf` or `anyOf` picked and `if`/`then`/`else` decided.
 */
import { isEqual } from './object-path.js';

export type Schema = Readonly<Record<string, unknown>>;

/** True for an object schema, not for `true`, `false` or a list. */
export const isSchema = (node: unknown): node is Schema =>
  typeof node === 'object' && node !== null && !Array.isArray(node);

export const COMPOSITION =
  '$ref $defs definitions allOf oneOf anyOf if then else';

/** How the branches of `oneOf` are told apart and named. */
export type VariantStrategy = 'const' | 'title' | 'index';

/** One place where a branch can be chosen. */
export interface SchemaVariant {
  /** The keys down to the object that has the branches. */
  readonly path: readonly string[];
  readonly index: number;
  readonly labels: readonly string[];
  /** The property whose `const` names each branch, when there is one. */
  readonly key?: string;
  readonly values?: readonly unknown[];
  /** The properties of each branch. */
  readonly fields: readonly (readonly string[])[];
}

export interface Composition {
  readonly root: unknown;
  readonly maxDepth: number;
  readonly resolver?: (ref: string) => unknown;
  readonly strategy: VariantStrategy;
  /** The branches picked by hand, by dotted path. */
  readonly chosen: Readonly<Record<string, number>>;
  readonly variants: SchemaVariant[];
  /** Tells a `$ref` that leads nowhere, or branches that all fit. */
  readonly report: (code: 'WPG-D014' | 'WPG-D015', detail: string) => void;
}

const BOUNDS = {
  max: ['minimum', 'exclusiveMinimum', 'minLength', 'minItems'],
  min: ['maximum', 'exclusiveMaximum', 'maxLength', 'maxItems'],
} as const;

/** Both schemas hold: the narrower bound, both `required`, joined members. */
export function getIntersection(below: Schema, above: Schema): Schema {
  const out: Record<string, unknown> = { ...below, ...above };
  for (const pick of ['max', 'min'] as const)
    for (const name of BOUNDS[pick])
      if (name in below && name in above)
        out[name] = Math[pick](below[name] as number, above[name] as number);
  const required = [below['required'], above['required']].flatMap(
    (one) => (one as unknown[] | undefined) ?? [],
  );
  if (required.length) out['required'] = [...new Set(required)];
  const [low, high] = [below['properties'], above['properties']];
  if (isSchema(low) && isSchema(high)) {
    const members: Record<string, unknown> = { ...low };
    for (const [key, one] of Object.entries(high))
      members[key] =
        isSchema(members[key]) && isSchema(one)
          ? { allOf: [members[key], one] }
          : one;
    out['properties'] = members;
  }
  return out;
}

/** Where a local `#/a/b` leads. */
function getLocal(root: unknown, ref: string): unknown {
  return ref
    .slice(1)
    .split('/')
    .filter(Boolean)
    .reduce<unknown>((node, part) => {
      const key = part.replace(/~1/g, '/').replace(/~0/g, '~');
      return isSchema(node) || Array.isArray(node)
        ? (node as Record<string, unknown>)[key]
        : undefined;
    }, root);
}

const getType = (value: unknown): string =>
  value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

/** True when the value has the type the schema asks for. */
function isOfType(type: unknown, value: unknown): boolean {
  if (type === undefined) return true;
  const types = [type].flat();
  if (types.includes('integer') && Number.isInteger(value)) return true;
  return types.includes(getType(value));
}

/**
 * Enough of the validation words to tell branches apart: `type`, `const`,
 * `enum`, `required`, `properties`, the bounds of numbers and `pattern`.
 */
export function isMatch(
  walk: Composition,
  node: unknown,
  value: unknown,
  depth = 0,
): boolean {
  if (node === false) return false;
  if (!isSchema(node) || depth > walk.maxDepth) return true;
  const ref = node['$ref'];
  if (typeof ref === 'string' && ref.startsWith('#'))
    if (!isMatch(walk, getLocal(walk.root, ref), value, depth + 1))
      return false;
  if ('const' in node && !isEqual(node['const'], value)) return false;
  const list = node['enum'] as unknown[] | undefined;
  if (list && !list.some((one) => isEqual(one, value))) return false;
  if (!isOfType(node['type'], value)) return false;
  if (typeof value === 'number') {
    if (value < Number(node['minimum'] ?? value)) return false;
    if (value > Number(node['maximum'] ?? value)) return false;
  }
  const pattern = node['pattern'] as string | undefined;
  if (pattern && typeof value === 'string')
    if (!new RegExp(pattern, 'u').test(value)) return false;
  const object = isSchema(value) ? value : {};
  const required = (node['required'] as string[] | undefined) ?? [];
  if (required.some((key) => object[key] === undefined)) return false;
  const members = node['properties'];
  return (
    !isSchema(members) ||
    Object.entries(members).every(
      ([key, one]) =>
        object[key] === undefined || isMatch(walk, one, object[key], depth + 1),
    )
  );
}

/** The property that has another `const` in every branch. */
function getKey(branches: readonly Schema[]): string | undefined {
  const members = branches.map((one) => one['properties']);
  if (!members.every(isSchema)) return undefined;
  return Object.keys(members[0] ?? {}).find((key) =>
    members.every((one) => isSchema(one[key]) && 'const' in one[key]),
  );
}

/** The branch chosen by hand, else named by the value, else the first fit. */
function getIndex(
  walk: Composition,
  branches: readonly Schema[],
  value: unknown,
  path: readonly string[],
  variant: Pick<SchemaVariant, 'key' | 'values'>,
): number {
  const { key, values } = variant;
  const object = isSchema(value) ? value : {};
  if (key && object[key] !== undefined) {
    const at = values!.findIndex((one) => isEqual(one, object[key]));
    if (at >= 0) return at;
  }
  const chosen = walk.chosen[path.join('.')];
  if (chosen !== undefined && branches[chosen]) return chosen;
  if (value === undefined) return 0;
  const fits = branches.flatMap((one, i) =>
    isMatch(walk, one, value) ? [i] : [],
  );
  if (fits.length > 1) walk.report('WPG-D015', path.join('.'));
  return fits[0] ?? 0;
}

/** Picks a branch of `oneOf` or `anyOf` and notes that there was a choice. */
function getBranch(
  walk: Composition,
  list: readonly unknown[],
  value: unknown,
  path: readonly string[],
  depth: number,
): Schema {
  const branches = list.map((one) =>
    getResolved(walk, one, value, path, depth),
  );
  const key = walk.strategy === 'const' ? getKey(branches) : undefined;
  const values = key
    ? branches.map(
        (one) => (one['properties'] as Record<string, Schema>)[key]!['const'],
      )
    : undefined;
  const index = getIndex(walk, branches, value, path, { key, values });
  const labels = branches.map((one, i) => {
    const title = walk.strategy === 'index' ? undefined : one['title'];
    const named = (values?.[i] ?? title ?? i + 1) as string | number;
    return String(named);
  });
  const fields = branches.map((one) =>
    Object.keys((one['properties'] as Schema | undefined) ?? {}),
  );
  walk.variants.push({ path, index, labels, key, values, fields });
  return branches[index]!;
}

/** The schema a `$ref` names, or nothing when it cannot be followed. */
function getTarget(walk: Composition, ref: string, depth: number): unknown {
  const local = ref.startsWith('#');
  const found =
    depth > walk.maxDepth
      ? undefined
      : local
        ? getLocal(walk.root, ref)
        : walk.resolver?.(ref);
  if (found === undefined) walk.report('WPG-D014', ref);
  return found;
}

/** The schema without composition words, as it applies to `value`. */
export function getResolved(
  walk: Composition,
  node: unknown,
  value: unknown,
  path: readonly string[],
  depth = 0,
): Schema {
  if (!isSchema(node)) return {};
  const { $ref, allOf, oneOf, anyOf, then, else: other, ...others } = node;
  const rest: Record<string, unknown> = { ...others };
  const condition = rest['if'];
  delete rest['if'];
  delete rest['$defs'];
  delete rest['definitions'];
  let out: Schema = rest;
  const add = (part: unknown, deeper = depth): void => {
    out = getIntersection(out, getResolved(walk, part, value, path, deeper));
  };
  if (typeof $ref === 'string') {
    const target = getTarget(walk, $ref, depth + 1);
    if (target !== undefined) add(target, depth + 1);
  }
  for (const part of (allOf as unknown[] | undefined) ?? []) add(part);
  if (condition !== undefined) {
    const branch = isMatch(walk, condition, value) ? then : other;
    if (branch !== undefined) add(branch);
  }
  for (const list of [oneOf, anyOf])
    if (Array.isArray(list) && list.length)
      out = getIntersection(out, getBranch(walk, list, value, path, depth));
  return out;
}
