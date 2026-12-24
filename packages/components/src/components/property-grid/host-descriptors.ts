/** Where the descriptors of a grid come from, and the one of a path. */
import { getDecoratedDescriptors } from './decorated.js';
import { getDescriptorSet, type DescriptorSet } from './descriptor-map.js';
import { getEffective, type EffectiveDescriptor } from './constraints.js';
import { getUniqueDiagnostics } from './descriptor-diagnostics.js';
import { getOverridden, getRuled } from './inference-rules.js';
import {
  getInferredSource,
  getMergedSources,
  type Sources,
} from './merge-sources.js';
import { getSchemaDescriptors } from './schema-descriptors.js';
import { validateDescriptors } from './validate-descriptors.js';
import { getLocalized } from './localize.js';
import { getDerived } from './derive.js';
import { getChosen, getSchemaStamp, setVariants } from './schema-variants.js';
import { getJoined, getProvided } from './async-sources.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorDiagnostic,
  WarPropertyDescriptorEntry,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { Parent } from './property-row.js';

export interface Resolution extends DescriptorSet {
  readonly diagnostics: readonly WarPropertyDescriptorDiagnostic[];
  /** True when a schema was given and nothing can be read from it. */
  readonly isFailed?: boolean;
}

const resolutions = new WeakMap<
  WarPropertyGrid,
  { readonly from: readonly unknown[]; readonly result: Resolution }
>();

const getSourceMap = (
  given: WarPropertyDescriptors | readonly WarPropertyDescriptorEntry[],
): ReadonlyMap<string, WarPropertyDescriptor> =>
  new Map(
    Array.isArray(given)
      ? (given as readonly WarPropertyDescriptorEntry[]).map((e) => [e.key, e])
      : Object.entries(given),
  );

/** The object whose class and keys the sources are read from. */
const getTarget = (host: WarPropertyGrid): object | undefined =>
  host.value ?? host.heldValue ?? host.objects?.[0];

/** The language of the grid: its `locale`, else the one of the page. */
const getLocale = (host: WarPropertyGrid): string =>
  (host as unknown as { createContext(): { locale: string } }).createContext()
    .locale;

function getMistakesOf(
  host: WarPropertyGrid,
  given: Parameters<typeof validateDescriptors>[0],
  source: string,
): WarPropertyDescriptorDiagnostic[] {
  const editors = Object.keys(host.editors ?? {});
  return validateDescriptors(given, {
    editors,
    source,
    locale: getLocale(host),
  });
}

const getDecoratedOf = (
  host: WarPropertyGrid,
): readonly WarPropertyDescriptorEntry[] => {
  const target = getTarget(host);
  return target ? getDecoratedDescriptors(target, host) : [];
};

/** What every source says, before the merge, and what is wrong with it. */
export function getSources(
  host: WarPropertyGrid,
  decorated = getDecoratedOf(host),
) {
  const only = host.descriptorSource;
  const found: WarPropertyDescriptorDiagnostic[] = [];
  const sources: Sources = {};
  let explicit = !only || only === 'explicit' ? host.descriptors : undefined;
  const provided = !only || only === 'explicit' ? getProvided(host) : undefined;
  // What is written on the grid wins over what arrived.
  if (provided) explicit = getJoined([provided, explicit]);
  if (explicit) {
    sources.explicit = getSourceMap(explicit);
    found.push(...getMistakesOf(host, explicit, 'explicit'));
  }
  if (decorated.length && (!only || only === 'decorators')) {
    sources.decorators = getSourceMap(decorated);
    found.push(...getMistakesOf(host, decorated, 'decorators'));
  }
  let isFailed = false;
  if (host.schema !== undefined && (!only || only === 'schema')) {
    const read = getSchemaDescriptors(host.schema, {
      ...host.schemaOptions,
      keywordMapping: host.schemaKeywordMapping,
      locale: getLocale(host),
      value: getTarget(host),
      variants: getChosen(host),
      messageOverrides: host.schemaMessageOverrides,
    });
    setVariants(host, read.variants);
    isFailed = !read.valid;
    sources.schema = getSourceMap(read.descriptors);
    found.push(...read.diagnostics);
  }
  return { sources, explicit, found, isFailed };
}

/** One pass: reads every source, merges them and checks them. */
function createResolution(
  host: WarPropertyGrid,
  decorated: readonly WarPropertyDescriptorEntry[],
): Resolution {
  const { sources, explicit, found, isFailed } = getSources(host, decorated);
  const set = createSet(host, sources, explicit, found);
  return { ...set, isFailed, diagnostics: getUniqueDiagnostics(found) };
}

/** The descriptors as given when only they speak, else the merge. */
function createSet(
  host: WarPropertyGrid,
  sources: Sources,
  explicit: WarPropertyGrid['descriptors'],
  found: WarPropertyDescriptorDiagnostic[],
): DescriptorSet {
  const asked =
    host.descriptorSources || host.sourcePrecedence || host.mergeStrategy;
  if (!sources.decorators && !sources.schema && !asked)
    return getDescriptorSet(explicit);
  // Inference joins the merge only when it is asked to change something.
  if (host.sourcePrecedence || host.mergeStrategy === 'intersection')
    sources.inferred = getInferredSource(getTarget(host));
  return getMergedSources(host, sources, found, getLocale(host));
}

/** The descriptors of the grid; worked out again when a source changes. */
export function getHostDescriptors(host: WarPropertyGrid): Resolution {
  const target = getTarget(host);
  const decorated = getDecoratedOf(host);
  const from = [
    host.descriptors,
    host.schema,
    decorated,
    host.descriptorSource,
    host.descriptorSources,
    host.sourcePrecedence,
    host.mergeStrategy,
    host.mergeFieldStrategies,
    host.metaMergeStrategy,
    host.inheritMetadata,
    host.schemaOptions,
    host.schemaMessageOverrides,
    host.schemaKeywordMapping,
    host.editors,
    getLocale(host),
    getProvided(host),
    getSchemaStamp(host),
    host.sourcePrecedence || host.mergeStrategy === 'intersection'
      ? target
      : undefined,
  ];
  const kept = resolutions.get(host);
  // An empty list of decorated fields is a new one each time.
  const same = kept?.from.every(
    (one, i) => one === from[i] || (i === 2 && !decorated.length),
  );
  if (kept && same) return kept.result;
  const result = createResolution(host, decorated);
  resolutions.set(host, { from, result });
  return result;
}

/** The descriptor at a path, following nested and item descriptors. */
export function resolveDescriptor(
  map: WarPropertyDescriptors | undefined,
  path: readonly string[],
): EffectiveDescriptor {
  // A dotted key of a list names its path as a whole.
  const whole = path.join('.');
  if (map && Object.hasOwn(map, whole)) return getEffective(map[whole]!);
  let found: WarPropertyDescriptor = { properties: map };
  for (const key of path) {
    const { properties, items } = getEffective(found);
    found =
      items ??
      (properties && Object.hasOwn(properties, key) ? properties[key]! : {});
  }
  return getEffective(found);
}

/** The descriptor a commit checks a path against. */
export function getPathDescriptor(
  host: WarPropertyGrid,
  path: readonly string[],
  index = 0,
): EffectiveDescriptor {
  const { map } = getHostDescriptors(host);
  const found = getOverridden(host, path, resolveDescriptor(map, path));
  const target = getState(host).targets[index];
  const parent = getPath(target, path.slice(0, -1)) as object | undefined;
  const derived = getDerived(host, path, parent, found, index);
  return getEffective(getLocalized(host, path, derived));
}

/** The descriptor of one child of a row, with the rules of the host. */
export function getChildDescriptor(
  host: WarPropertyGrid,
  parent: Parent,
  key: string,
): EffectiveDescriptor {
  const given =
    parent.items ??
    (parent.descriptors && Object.hasOwn(parent.descriptors, key)
      ? parent.descriptors[key]!
      : {});
  const path = [...parent.path, key];
  const ruled = getRuled(host, path, given, parent.values);
  const derived = getDerived(host, path, parent.values[0], ruled);
  return getEffective(getLocalized(host, path, derived));
}
