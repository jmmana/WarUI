import {
  nothing,
  unsafeCSS,
  type CSSResult,
  type ReactiveController,
} from 'lit';
import { devWarn, isDevMode } from './dev-warn.js';
import { featureHooks } from './feature-hooks.js';

/** What a feature module may export; anything else is read by its component. */
export interface WarFeatureModule {
  /** Adopted by every shadow root of the component once the feature loads. */
  styles?: CSSResult;
  /** The feature's part of the template, rendered through `renderFeature`. */
  render?: (host: never, ...args: never[]) => unknown;
  /**
   * Creates the feature's per-host behaviour, called once for every host of the
   * class once the feature has loaded; the controller is added to the host.
   */
  createController?: (host: never) => WarFeatureController;
}

/**
 * Per-host behaviour of a feature: a Lit reactive controller that also sees
 * the changed properties of each update, in the order the features are declared.
 */
export interface WarFeatureController extends ReactiveController {
  /** Runs in the host's `willUpdate`. */
  willUpdate?(changed: Map<PropertyKey, unknown>): void;
  /** Runs in the host's `updated`. */
  updated?(changed: Map<PropertyKey, unknown>): void;
}

/** One lazily loaded feature of a component. */
export interface WarFeature {
  /**
   * The properties that load the feature, each with its default: the value
   * the constructor gives it, or `undefined` when it has none. Setting one
   * (or its attribute) to any other value loads the feature. A plain list of
   * names means every default is empty (`undefined`, `null`, `''` or `false`).
   */
  readonly props: Readonly<Record<string, unknown>> | readonly string[];
  /** Events (such as `war-click`) whose listeners, added on the host, load the feature. */
  readonly events?: readonly string[];
  /** CSS selector: the feature loads when the host connects inside a match. */
  readonly context?: string;
  /** Loads the feature on connect while development warnings are on. */
  readonly development?: boolean;
  readonly load: () => Promise<object>;
}

export type WarFeatures = Readonly<Record<string, WarFeature>>;

type Host = HTMLElement & {
  requestUpdate(name?: PropertyKey, oldValue?: unknown): void;
  renderRoot?: HTMLElement | DocumentFragment;
  addController?(controller: ReactiveController): void;
};

/**
 * What a class with a lazy index declares next to its (initially empty)
 * `features` table: the table downloads from `featureIndex` when a trigger
 * fires. The triggers the core can tell without the table are the event
 * names and the context selectors; a property set to a new value also counts.
 */
export interface WarFeatureTriggers {
  readonly events?: readonly string[];
  /** CSS selector list: matching any ancestor (or the host) loads the index. */
  readonly context?: string;
}

interface FeatureClass {
  features?: WarFeatures;
  featureIndex?: () => Promise<{ features: WarFeatures }>;
  featureTriggers?: WarFeatureTriggers;
  elementStyles?: unknown[];
  styles?: unknown;
  development?: boolean;
}

const statics = (host: Host) => host.constructor as unknown as FeatureClass;

const modules = new WeakMap<WarFeature, WarFeatureModule>();
const loading = new Map<WarFeature, Promise<unknown>>();
/**
 * Properties set since the last update, and whether a set moved one away from
 * a value it already had (which the list form counts as a use).
 */
const touched = new WeakMap<Host, Map<string, boolean>>();
const live = new Set<Host>();
/** The controller each loaded feature module created for a host. */
const controllers = new WeakMap<Host, Map<object, WarFeatureController>>();

/** Classes whose index is loading (promise) or loaded (true). */
const indexes = new WeakMap<object, Promise<unknown> | true>();
/** Hosts of a lazy class that finished their constructor: later sets are real. */
const settled = new WeakSet<Host>();
/** The pending index load, and what follows it, of each host. */
const waiting = new WeakMap<Host, Promise<unknown>>();

/** True while a class has an index that has not loaded. */
const hasLazyIndex = (cls: FeatureClass): boolean =>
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
  const run = loadFeatureIndex(statics(host)).then(then);
  const previous = waiting.get(host);
  const both = previous ? Promise.all([previous, run]) : run;
  waiting.set(host, both);
  void both.finally(() => waiting.get(host) === both && waiting.delete(host));
}

/**
 * Called at the end of a lazy component's constructor: what was set so far
 * are its defaults, so only later sets can load the index.
 */
export function setFeatureDefaults(host: Host): void {
  settled.add(host);
  touched.delete(host);
}

const entries = (host: Host): [string, WarFeature][] =>
  Object.entries(statics(host).features ?? {});
const declared = (host: Host): WarFeature[] =>
  entries(host).map(([, feature]) => feature);
const isList = (props: WarFeature['props']): props is readonly string[] =>
  Array.isArray(props);
const propsOf = (feature: WarFeature): readonly string[] =>
  isList(feature.props) ? feature.props : Object.keys(feature.props);

/**
 * Notes every property of the features not yet loaded, for a `requestUpdate()`
 * without a name: an in-place change (`list.push(x)`) is then picked up.
 */
export function noteUnloadedFeatures(host: Host): void {
  for (const feature of declared(host)) {
    if (modules.has(feature) || loading.has(feature)) continue;
    if (isList(feature.props)) continue;
    let names = touched.get(host);
    if (!names) touched.set(host, (names = new Map<string, boolean>()));
    for (const name of Object.keys(feature.props))
      if (!names.has(name)) names.set(name, false);
  }
}

/** Notes a property that was set; decided before the next update. */
export function noteFeature(
  host: Host,
  name: PropertyKey,
  previous?: unknown,
): void {
  if (typeof name !== 'string') return;
  let names = touched.get(host);
  if (!names) touched.set(host, (names = new Map<string, boolean>()));
  const moved =
    previous !== undefined &&
    !Object.is(previous, (host as unknown as Record<string, unknown>)[name]);
  names.set(name, moved || names.get(name) === true);
}

/** 1 for an empty array, 2 for an empty plain object, else 0. */
const emptiness = (value: unknown): number =>
  Array.isArray(value)
    ? +!value.length
    : (value as object | null)?.constructor === Object &&
        !Object.keys(value as object).length
      ? 2
      : 0;

/**
 * True when `value` is the declared default; any two empty arrays match, and
 * so do any two empty plain objects.
 */
export function isFeatureDefault(value: unknown, declared: unknown): boolean {
  return (
    Object.is(value, declared) ||
    (emptiness(declared) > 0 && emptiness(declared) === emptiness(value))
  );
}

/**
 * True when a property set on the host needs the feature: its value differs
 * from the declared default. The list form has no declared defaults, so it
 * counts any non-empty value, or a set that changed a value already there.
 */
function uses(
  feature: WarFeature,
  name: string,
  value: unknown,
  moved: boolean,
): boolean {
  const props = feature.props;
  if (isList(props))
    return (
      props.includes(name) &&
      (moved ||
        (value !== undefined &&
          value !== null &&
          value !== '' &&
          value !== false))
    );
  return Object.hasOwn(props, name) && !isFeatureDefault(value, props[name]);
}

/** Starts loading every feature whose properties differ from their defaults. */
export function loadChangedFeatures(host: Host): void {
  const names = touched.get(host);
  if (!names?.size) return;
  if (hasLazyIndex(statics(host))) {
    // Any property set after the constructor may need a feature: load the index first.
    if (!waiting.has(host))
      loadIndexThen(host, () => loadChangedFeatures(host));
    return;
  }
  const values = host as unknown as Record<string, unknown>;
  for (const feature of declared(host)) {
    if (modules.has(feature) || loading.has(feature)) continue;
    let used = false;
    for (const [name, moved] of names)
      if ((used = uses(feature, name, values[name], moved))) break;
    if (!used) continue;
    void loadFeatureModule(feature, host.localName);
  }
  names.clear();
}

/**
 * Loads a feature now, whatever its properties hold, and resolves with its
 * module (undefined when the class has no such feature or the load failed).
 * For optional public methods, which load their code on first call.
 */
export async function loadFeature<T>(
  host: Host,
  name: string,
): Promise<T | undefined> {
  if (hasLazyIndex(statics(host))) await loadFeatureIndex(statics(host));
  const feature = statics(host).features?.[name];
  if (!feature) return undefined;
  if (!modules.has(feature))
    await (loading.get(feature) ?? loadFeatureModule(feature, host.localName));
  return modules.get(feature) as T | undefined;
}

/**
 * Starts loading a feature of a class before any of its hosts needs it, for
 * helpers outside the component (such as a delegated listener) that rely on it.
 */
export function loadClassFeature(
  ctor: { features?: WarFeatures },
  name: string,
): Promise<unknown> | undefined {
  if (hasLazyIndex(ctor)) {
    return loadFeatureIndex(ctor).then(() => loadClassFeature(ctor, name));
  }
  const feature = ctor.features?.[name];
  if (!feature || modules.has(feature)) return undefined;
  return loading.get(feature) ?? loadFeatureModule(feature, name);
}

/** Starts loading a feature; `tag` names it in the warning when the load fails. */
function loadFeatureModule(feature: WarFeature, tag: string): Promise<unknown> {
  const run = feature
    .load()
    .then(
      (module) => applyFeatureModule(feature, module),
      (error: unknown) =>
        devWarn(tag, `a feature failed to load: ${String(error)}`),
    )
    .finally(() => loading.delete(feature));
  loading.set(feature, run);
  return run;
}

/**
 * Registers a loaded feature module. Every live instance updates as if the
 * feature's properties had just been set, so the feature sees them as changed.
 */
export function applyFeatureModule(feature: WarFeature, module: object): void {
  modules.set(feature, module);
  for (const host of live)
    if (declared(host).includes(feature)) {
      applyClassStyles(statics(host), module);
      adoptFeatureStyles(host);
      applyFeatureControllers(host);
      host.requestUpdate();
      for (const name of propsOf(feature)) host.requestUpdate(name, undefined);
    }
}

/** The feature styles already joined into a class's single `styles` result. */
const joined = new WeakMap<FeatureClass, Set<CSSResult>>();

/**
 * Adds a feature's styles to the class styles: code reading `Class.styles`
 * sees them. A list grows; a single result stays one result, joined with them.
 */
function applyClassStyles(cls: FeatureClass, module: object): void {
  const styles = (module as WarFeatureModule).styles;
  const current = cls.styles as CSSResult | unknown[] | undefined;
  if (!styles) return;
  if (Array.isArray(current) || !current) {
    const list = current ?? [];
    if (!list.flat(Infinity).includes(styles)) cls.styles = [...list, styles];
    return;
  }
  let done = joined.get(cls);
  if (!done) joined.set(cls, (done = new Set()));
  if (done.has(styles)) return;
  done.add(styles);
  cls.styles = unsafeCSS(`${current.cssText}\n${styles.cssText}`);
}

/** Adds, once per host, the controller of every loaded feature that has one. */
function applyFeatureControllers(host: Host): void {
  let made = controllers.get(host);
  for (const [, feature] of entries(host)) {
    const module = modules.get(feature);
    if (!module?.createController || made?.has(module)) continue;
    if (!made)
      controllers.set(host, (made = new Map<object, WarFeatureController>()));
    const controller = (
      module.createController as (host: Host) => WarFeatureController
    )(host);
    made.set(module, controller);
    host.addController?.(controller);
  }
}

/** The controller a loaded feature created for this host, if any. */
export function getFeatureController<T>(
  host: Host,
  name: string,
): T | undefined {
  const feature = statics(host).features?.[name];
  const module = feature && modules.get(feature);
  return (module && controllers.get(host)?.get(module)) as T | undefined;
}

/** Runs the `willUpdate` or `updated` step of every feature controller, in declared order. */
export function updateFeatureControllers(
  host: Host,
  changed: Map<PropertyKey, unknown>,
  done: boolean,
): void {
  const made = controllers.get(host);
  if (!made) return;
  for (const [, feature] of entries(host)) {
    const module = modules.get(feature);
    const controller = module && made.get(module);
    if (done) controller?.updated?.(changed);
    else controller?.willUpdate?.(changed);
  }
}

/** Loads the features that listen for `type` (a listener was added on the host). */
export function loadListenerFeatures(host: Host, type: string): void {
  const cls = statics(host);
  if (hasLazyIndex(cls)) {
    if (cls.featureTriggers?.events?.includes(type))
      loadIndexThen(host, () => loadListenerFeatures(host, type));
    return;
  }
  for (const feature of declared(host))
    if (
      feature.events?.includes(type) &&
      !modules.has(feature) &&
      !loading.has(feature)
    )
      void loadFeatureModule(feature, host.localName);
}

/** Loads the features whose context or development switch applies to a connected host. */
function loadContextFeatures(host: Host): void {
  const cls = statics(host);
  const development = cls.development || isDevMode();
  if (hasLazyIndex(cls)) {
    const context = cls.featureTriggers?.context;
    if (development || (context && host.closest(context)))
      loadIndexThen(host, () => loadContextFeatures(host));
    return;
  }
  for (const feature of declared(host)) {
    if (modules.has(feature) || loading.has(feature)) continue;
    if (
      (feature.development && development) ||
      (feature.context && host.closest(feature.context))
    )
      void loadFeatureModule(feature, host.localName);
  }
}

/** Alias of `applyFeatureModule`, kept for the existing `provideFeature` callers. */
export const provideFeature = applyFeatureModule;

/** Marks the named features of a class as loaded, synchronously (`full` entries). */
export function applyFeatureModules(
  ctor: { features?: WarFeatures },
  loaded: Record<string, object>,
  index?: WarFeatures,
): void {
  if (index) applyFeatureIndex(ctor, index);
  for (const [name, module] of Object.entries(loaded)) {
    const feature = ctor.features?.[name];
    if (!feature) continue;
    applyFeatureModule(feature, module);
    // Server rendering reads the class styles.
    const styles = (module as WarFeatureModule).styles;
    const own = (ctor as FeatureClass).elementStyles;
    if (styles && own && !own.includes(styles)) own.push(styles);
    // Code reading `Class.styles` sees the full component too.
    applyClassStyles(ctor, module);
  }
}

/** Alias of `applyFeatureModules`, kept for the `full` entries that call `provideFeatures`. */
export const provideFeatures = applyFeatureModules;

/** The loaded module of a feature, or undefined until it has loaded. */
export function featureModule<T>(host: Host, name: string): T | undefined {
  const feature = statics(host).features?.[name];
  return (feature && modules.get(feature)) as T | undefined;
}

/** Renders a feature's part, or `nothing` until it has loaded. */
export function renderFeature(
  host: Host,
  name: string,
  args: unknown[],
): unknown {
  const render = featureModule<WarFeatureModule>(host, name)?.render as
    ((host: Host, ...args: unknown[]) => unknown) | undefined;
  return render ? render(host, ...args) : nothing;
}

/** Resolves once every feature the host's class is loading has settled. */
export function featuresLoading(host: Host): Promise<unknown> | undefined {
  const runs = declared(host).flatMap((feature) => loading.get(feature) ?? []);
  return runs.length ? Promise.all(runs) : undefined;
}

/** Tracks a connected host so loaded features reach it. */
export function syncFeatureHost(host: Host, connected: boolean): void {
  if (!connected) {
    live.delete(host);
    return;
  }
  live.add(host);
  adoptFeatureStyles(host);
  applyFeatureControllers(host);
  loadContextFeatures(host);
}

/**
 * Adds the styles of loaded features to the class styles (new shadow roots and
 * SSR) and to the host's shadow root, unless that root was left unstyled.
 */
export function adoptFeatureStyles(host: Host): void {
  const own = statics(host).elementStyles;
  const root = host.renderRoot;
  for (const [name, feature] of entries(host)) {
    const styles = modules.get(feature)?.styles;
    if (!styles) continue;
    if (own && !own.includes(styles)) own.push(styles);
    const sheet = styles.styleSheet;
    // Server rendering (connectedCallback opted in) has no shadow root class.
    if (typeof ShadowRoot === 'undefined' || !(root instanceof ShadowRoot))
      continue;
    if (sheet && root.adoptedStyleSheets.length) {
      if (!root.adoptedStyleSheets.includes(sheet))
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    } else if (!sheet && !root.querySelector(`style[data-feature=${name}]`)) {
      const style = document.createElement('style');
      style.dataset['feature'] = name;
      style.textContent = styles.cssText;
      root.append(style);
    }
  }
}

/** Notes the unloaded features of a host; a lazy class loads its index first. */
function updateUnloadedFeatures(host: Host): void {
  if (!hasLazyIndex(statics(host))) return noteUnloadedFeatures(host);
  if (settled.has(host)) loadIndexThen(host, () => noteUnloadedFeatures(host));
}

/** The pending loads of a host, its class index among them. */
function getPendingLoads(host: Host): Promise<unknown> | undefined {
  const runs = featuresLoading(host);
  const index = waiting.get(host);
  return runs && index ? Promise.all([runs, index]) : (runs ?? index);
}

const runtime = {
  featuresLoading: getPendingLoads,
  featureModule,
  loadChangedFeatures,
  noteFeature,
  loadListenerFeatures,
  noteUnloadedFeatures: updateUnloadedFeatures,
  renderFeature,
  syncFeatureHost,
  updateFeatureControllers,
};
featureHooks.run = runtime;

/**
 * Declares a component's features (`static features = defineFeatures({...})`).
 * It returns the table unchanged; importing it is what brings the feature
 * runtime into the bundle, so components without features do not carry it.
 */
export function defineFeatures<T extends WarFeatures>(features: T): T {
  // Installing the runtime here keeps a minifier from inlining the call and
  // dropping this module (and so its hooks) from the bundle.
  featureHooks.run ??= runtime;
  return features;
}
