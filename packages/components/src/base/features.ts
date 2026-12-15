import { nothing, type CSSResult } from 'lit';
import { devWarn } from './dev-warn.js';

/** What a feature module may export; anything else is read by its component. */
export interface WarFeatureModule {
  /** Adopted by every shadow root of the component once the feature loads. */
  styles?: CSSResult;
  /** The feature's part of the template, rendered through `renderFeature`. */
  render?: (host: never, ...args: never[]) => unknown;
}

/** One lazily loaded feature of a component. */
export interface WarFeature {
  /** Setting any of these properties (or their attributes) loads the feature. */
  readonly props: readonly string[];
  readonly load: () => Promise<object>;
}

export type WarFeatures = Readonly<Record<string, WarFeature>>;

type Host = HTMLElement & {
  requestUpdate(name?: PropertyKey, oldValue?: unknown): void;
  renderRoot?: HTMLElement | DocumentFragment;
};

interface FeatureClass {
  features?: WarFeatures;
  elementStyles?: unknown[];
  styles?: unknown;
}

const statics = (host: Host) => host.constructor as unknown as FeatureClass;

const modules = new WeakMap<WarFeature, WarFeatureModule>();
const loading = new Map<WarFeature, Promise<unknown>>();
const touched = new WeakMap<Host, Set<string>>();
/** Defaults per class, read once from the first instance's own initial values. */
const pristine = new WeakMap<object, Record<string, unknown>>();
const live = new Set<Host>();

const entries = (host: Host): [string, WarFeature][] =>
  Object.entries(statics(host).features ?? {});
const declared = (host: Host): WarFeature[] =>
  entries(host).map(([, feature]) => feature);

/** Notes a feature property that changed; decided before the next update. */
export function noteFeature(
  host: Host,
  name: PropertyKey,
  previous?: unknown,
): void {
  if (typeof name !== 'string') return;
    const defaults = defaultsOf(host);
  if (!(name in defaults))
    defaults[name] =
      previous !== undefined
        ? previous
        : inConstructor()
          ? (host as unknown as Record<string, unknown>)[name]
          : undefined;
  let names = touched.get(host);
  if (!names) touched.set(host, (names = new Set()));
  names.add(name);
}

/** True when the running code is a constructor, so a first set is initial. */
function inConstructor(): boolean {
  const frames = (new Error().stack ?? '').split('\n').slice(1);
  for (const frame of frames) {
    if (/requestUpdate|reactive-element|noteFeature|inConstructor|\bset\b|\.set /.test(frame))
      continue;
    return /\bnew\s|constructor/.test(frame);
  }
  return false;
}

/**
 * Class defaults, never learned from a value someone set. A property set while
 * the constructor runs has that value as its default; a first set from anywhere
 * else reports the default as its previous value (undefined when the field has
 * no initializer). No extra instance is ever constructed.
 */
function defaultsOf(host: Host): Record<string, unknown> {
  let defaults = pristine.get(host.constructor);
  if (!defaults) pristine.set(host.constructor, (defaults = {}));
  return defaults;
}

/** Starts loading every feature whose properties differ from their defaults. */
export function flushFeatures(host: Host): void {
  const names = touched.get(host);
  if (!names?.size) return;
  const probe = defaultsOf(host);
  const values = host as unknown as Record<string, unknown>;
  for (const feature of declared(host)) {
    if (modules.has(feature) || loading.has(feature)) continue;
    const used = feature.props.some((name) => {
      if (!names.has(name)) return false;
      const value = values[name];
      return !Object.is(value, probe[name]);
    });
    if (!used) continue;
    const run = feature
      .load()
      .then(
        (module) => provideFeature(feature, module),
        (error: unknown) =>
          devWarn(host.localName, `a feature failed to load: ${String(error)}`),
      )
      .finally(() => loading.delete(feature));
    loading.set(feature, run);
  }
  names.clear();
}

/**
 * Registers a loaded feature module. Every live instance updates as if the
 * feature's properties had just been set, so the feature sees them as changed.
 */
export function provideFeature(feature: WarFeature, module: object): void {
  modules.set(feature, module);
  for (const host of live)
    if (declared(host).includes(feature)) {
      adoptFeatureStyles(host);
      host.requestUpdate();
      for (const name of feature.props) host.requestUpdate(name, undefined);
    }
}

/** Marks the named features of a class as loaded, synchronously (`full` entries). */
export function provideFeatures(
  ctor: { features?: WarFeatures },
  loaded: Record<string, object>,
): void {
  for (const [name, module] of Object.entries(loaded)) {
    const feature = ctor.features?.[name];
    if (!feature) continue;
    provideFeature(feature, module);
    // Server rendering reads the class styles.
    const styles = (module as WarFeatureModule).styles;
    const own = (ctor as FeatureClass).elementStyles;
    if (styles && own && !own.includes(styles)) own.push(styles);
    // Code reading `Class.styles` sees the full component too.
    if (styles) {
      const cls = ctor as FeatureClass;
      const current = cls.styles;
      const list = Array.isArray(current)
        ? (current as unknown[])
        : current
          ? [current]
          : [];
      if (!list.flat(Infinity).includes(styles)) cls.styles = [...list, styles];
    }
  }
}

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
export function trackFeatureHost(host: Host, connected: boolean): void {
  if (!connected) {
    live.delete(host);
    return;
  }
  live.add(host);
  adoptFeatureStyles(host);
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
