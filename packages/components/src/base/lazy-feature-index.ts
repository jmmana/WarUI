/**
 * The lazy feature index: a class whose `features` table starts empty downloads
 * it from `featureIndex`. Only such classes install it, by wrapping the feature
 * runtime, so the other components do not carry it.
 */
import { devWarn, isDevMode } from './dev-warn.js';
import { featureHooks } from './feature-hooks.js';
import {
  defineFeatures,
  type WarFeatures,
  type WarFeatureTriggers,
} from './features.js';

interface IndexedClass {
  features?: WarFeatures;
  featureIndex?: () => Promise<{ features: WarFeatures }>;
  featureTriggers?: WarFeatureTriggers;
  development?: boolean;
}

type Runtime = NonNullable<typeof featureHooks.run>;
type Host = Parameters<Runtime['syncFeatureHost']>[0];

/** Classes whose index is loading (promise) or loaded (true). */
const indexes = new WeakMap<object, Promise<unknown> | true>();
/** Hosts of a lazy class that finished their constructor: later sets are real. */
const settled = new WeakSet<HTMLElement>();
/** Hosts that set a property after their constructor, before the index loaded. */
const changed = new WeakSet<HTMLElement>();
/** The pending index load, and what follows it, of each host. */
const waiting = new WeakMap<HTMLElement, Promise<unknown>>();

const getClass = (host: Host) => host.constructor as unknown as IndexedClass;

/** True while a class has an index that has not loaded. */
const isIndexPending = (cls: IndexedClass): boolean =>
  Boolean(cls.featureIndex) && indexes.get(cls) !== true;

/** Fills the (empty) features table of a class from its index module. */
export function applyFeatureIndex(
  cls: { features?: WarFeatures },
  features: WarFeatures,
): void {
  Object.assign((cls.features ??= {}), features);
  indexes.set(cls, true);
}

/** Loads the feature index of a class, once; resolves when its table is filled. */
export function loadFeatureIndex(cls: {
  features?: WarFeatures;
  featureIndex?: () => Promise<{ features: WarFeatures }>;
}): Promise<unknown> {
  const state = indexes.get(cls);
  if (state) return state === true ? Promise.resolve() : state;
  if (!cls.featureIndex) return Promise.resolve();
  const run = cls.featureIndex().then(
    (module) => applyFeatureIndex(cls, module.features),
    (error: unknown) => {
      indexes.delete(cls);
      devWarn(
        'war-element',
        `the feature index failed to load: ${String(error)}`,
      );
    },
  );
  indexes.set(cls, run);
  return run;
}

/** Runs `then` for a host once its class index has loaded. */
function loadIndexThen(host: Host, then: () => void): void {
  const run = loadFeatureIndex(getClass(host)).then(then);
  const previous = waiting.get(host);
  const both = previous ? Promise.all([previous, run]) : run;
  waiting.set(host, both);
  void both.finally(() => waiting.get(host) === both && waiting.delete(host));
}

/** Teaches the feature runtime to load the index before it needs the table. */
function applyIndexRuntime(run: Runtime): void {
  const base = { ...run };
  run.noteFeature = (host, name, previous) => {
    const cls = getClass(host);
    // What a lazy component sets in its constructor are its defaults.
    if (cls.featureIndex && !settled.has(host)) return;
    base.noteFeature(host, name, previous);
    if (typeof name === 'string' && isIndexPending(cls)) changed.add(host);
  };
  run.loadChangedFeatures = (host) => {
    if (!isIndexPending(getClass(host))) return base.loadChangedFeatures(host);
    // Any property set after the constructor may need a feature: load the index first.
    if (changed.has(host) && !waiting.has(host))
      loadIndexThen(host, () => run.loadChangedFeatures(host));
  };
  run.noteUnloadedFeatures = (host) => {
    if (!isIndexPending(getClass(host))) return base.noteUnloadedFeatures(host);
    if (settled.has(host))
      loadIndexThen(host, () => base.noteUnloadedFeatures(host));
  };
  run.loadListenerFeatures = (host, type) => {
    const cls = getClass(host);
    if (!isIndexPending(cls)) return base.loadListenerFeatures(host, type);
    if (cls.featureTriggers?.events?.includes(type))
      loadIndexThen(host, () => base.loadListenerFeatures(host, type));
  };
  run.syncFeatureHost = (host, connected) => {
    base.syncFeatureHost(host, connected);
    const cls = getClass(host);
    if (!connected || !isIndexPending(cls)) return;
    const context = cls.featureTriggers?.context;
    if (cls.development || isDevMode() || (context && host.closest(context)))
      loadIndexThen(host, () => base.loadContextFeatures(host));
  };
  run.featuresLoading = (host) => {
    const loads = base.featuresLoading(host);
    const index = waiting.get(host);
    return loads && index ? Promise.all([loads, index]) : (loads ?? index);
  };
}

/** Installs the lazy index runtime, once. */
function setIndexRuntime(): void {
  if (featureHooks.loadIndex) return;
  applyIndexRuntime(featureHooks.run!);
  featureHooks.loadIndex = (cls) =>
    isIndexPending(cls) ? loadFeatureIndex(cls) : undefined;
}

/**
 * Declares the features of a class with a lazy index
 * (`static features = createLazyFeatures()`): the table starts empty.
 */
export function createLazyFeatures(): WarFeatures {
  const features = defineFeatures({});
  setIndexRuntime();
  return features;
}

/**
 * Called at the end of a lazy component's constructor: what was set so far
 * are its defaults, so only later sets can load the index.
 */
export function setFeatureDefaults(host: HTMLElement): void {
  setIndexRuntime();
  settled.add(host);
}
