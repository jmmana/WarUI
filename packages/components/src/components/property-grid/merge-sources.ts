/** The sources of descriptors, merged field by field by precedence. */
import { createDiagnostic } from './descriptor-diagnostics.js';
import { formatFields, hasEmptyRange, getMerged } from './merge-descriptors.js';
import { formatName, resolveType } from './property-infer.js';
import type { DescriptorSet } from './descriptor-map.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorDiagnostic,
  WarPropertyDescriptorSource,
  WarPropertyMergeStrategy,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export type Sources = Partial<
  Record<
    WarPropertyDescriptorSource,
    ReadonlyMap<string, WarPropertyDescriptor>
  >
>;

const DEFAULT: readonly WarPropertyDescriptorSource[] = [
  'explicit',
  'decorators',
  'schema',
  'inferred',
];

/** What the values themselves say: a type and a label per own key. */
export function getInferredSource(
  target: object | undefined,
): ReadonlyMap<string, WarPropertyDescriptor> {
  return new Map(
    Object.entries(target ?? {}).map(([key, value]) => [
      key,
      {
        label: formatName(key),
        ...(value !== null &&
          value !== undefined && { type: resolveType({}, value) }),
      },
    ]),
  );
}

/** The enabled sources that say something, the lowest precedence first. */
function getActive(
  host: WarPropertyGrid,
  sources: Sources,
): [WarPropertyDescriptorSource, ReadonlyMap<string, WarPropertyDescriptor>][] {
  const order = host.sourcePrecedence ?? DEFAULT;
  const rank = (name: WarPropertyDescriptorSource) => {
    const at = order.indexOf(name);
    return at < 0 ? order.length + DEFAULT.indexOf(name) : at;
  };
  return [...DEFAULT]
    .filter((name) => host.descriptorSources?.includes(name) ?? true)
    .flatMap((name) => {
      const map = sources[name];
      return map ? [[name, map] as const] : [];
    })
    .sort(([a], [b]) => rank(b) - rank(a))
    .map(([name, map]) => [name, map]);
}

/** Which keys are listed, as `mergeStrategy` says. */
function getMembers(
  strategy: WarPropertyMergeStrategy,
  active: ReturnType<typeof getActive>,
): string[] {
  if (strategy === 'explicit')
    return [...(active.find(([n]) => n === 'explicit')?.[1].keys() ?? [])];
  const listed = active.filter(([name]) => name !== 'inferred');
  // Listed from the base source up: it gives the order.
  const base = DEFAULT.filter((name) => name !== 'inferred').reverse();
  const keys = new Set(
    base.flatMap((name) => [
      ...(listed.find(([n]) => n === name)?.[1].keys() ?? []),
    ]),
  );
  return strategy === 'intersection'
    ? [...keys].filter((key) => active.every(([, map]) => map.has(key)))
    : [...keys];
}

/** One descriptor from every source that has the key. */
function getMergedKey(
  host: WarPropertyGrid,
  key: string,
  active: ReturnType<typeof getActive>,
  found: WarPropertyDescriptorDiagnostic[],
  locale: string,
): WarPropertyDescriptor {
  const strategy = host.mergeFieldStrategies?.constraints;
  let merged: Record<string, unknown> = {};
  const types = new Set<unknown>();
  for (const [name, map] of active) {
    const given = map.get(key);
    if (!given) continue;
    if (given.type && name !== 'inferred') types.add(given.type);
    merged = getMerged(
      merged,
      formatFields({ ...given }),
      strategy,
      host.metaMergeStrategy,
    );
  }
  const report = (code: string, detail: string) =>
    found.push(
      createDiagnostic(code, { path: key, source: 'merge', detail, locale }),
    );
  if (types.size > 1) report('WPG-D010', [...types].join(', '));
  if (strategy === 'intersect' && hasEmptyRange(merged))
    report('WPG-D007', key);
  delete merged['key'];
  return merged;
}

/** The descriptors and keys the sources give together. */
export function getMergedSources(
  host: WarPropertyGrid,
  sources: Sources,
  found: WarPropertyDescriptorDiagnostic[],
  locale: string,
): DescriptorSet {
  const active = getActive(host, sources);
  const keys = getMembers(host.mergeStrategy ?? 'union', active);
  const map = Object.fromEntries(
    keys.map((key) => {
      const merged = getMergedKey(host, key, active, found, locale);
      return [key, { ...merged, label: merged.label ?? key }];
    }),
  );
  return { map, keys };
}
