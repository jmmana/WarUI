/** Framework integration helpers for WarBackdrop: bindings, adapters, portals, lazy features and test utilities. */
import type { WarBackdrop, WarBackdropEventDetail } from './war-backdrop.js';

/** Event names with their detail types, for typed listeners in every framework. */
export interface WarBackdropEventMap {
  'war-show': CustomEvent<WarBackdropEventDetail>;
  'war-shown': CustomEvent<WarBackdropEventDetail>;
  'war-hide': CustomEvent<WarBackdropEventDetail>;
  'war-hidden': CustomEvent<WarBackdropEventDetail>;
}

/** Adds a listener whose event detail is typed; returns the remover. */
export function onBackdropEvent<K extends keyof WarBackdropEventMap>(
  el: HTMLElement,
  name: K,
  run: (event: WarBackdropEventMap[K]) => void,
): () => void {
  const listener = (event: Event): void =>
    run(event as WarBackdropEventMap[K]);
  el.addEventListener(name, listener);
  return () => el.removeEventListener(name, listener);
}

/** A value holder that frameworks (signals, refs, stores, models) can implement. */
export interface BackdropStore {
  get(): boolean;
  set(next: boolean): void;
}

/** Keeps `open` and a store in sync in both directions without update loops. */
export function bindBackdropOpen(
  el: WarBackdrop,
  store: BackdropStore,
): { sync(): void; dispose(): void } {
  let applying = false;
  const sync = (): void => {
    if (applying) return;
    applying = true;
    try {
      const wanted = store.get();
      if (el.open !== wanted) el.open = wanted;
    } finally {
      applying = false;
    }
  };
  const push = (): void => {
    if (applying) return;
    applying = true;
    try {
      const now = el.state === 'open' || el.state === 'opening';
      if (store.get() !== now) store.set(now);
    } finally {
      applying = false;
    }
  };
  const offs = (['war-shown', 'war-hidden'] as const).map((name) =>
    onBackdropEvent(el, name, push),
  );
  sync();
  return {
    sync,
    dispose: () => {
      for (const off of offs) off();
    },
  };
}

/** Form and state recipe: value, dirty state, reset and external updates that never overwrite user input. */
export function createBackdropFormState(
  el: WarBackdrop,
  initial = false,
): {
  value(): boolean;
  dirty(): boolean;
  reset(): void;
  external(next: boolean): boolean;
  dispose(): void;
} {
  let typing = false;
  const mark = (): void => {
    typing = true;
    queueMicrotask(() => {
      typing = false;
    });
  };
  const offs = (['war-show', 'war-hide'] as const).map((n) =>
    onBackdropEvent(el, n, mark),
  );
  el.open = initial;
  const value = (): boolean => el.state === 'open' || el.state === 'opening';
  return {
    value,
    dirty: () => el.open !== initial,
    reset: () => {
      el.open = initial;
    },
    external(next) {
      if (typing) return false;
      el.open = next;
      return true;
    },
    dispose: () => {
      for (const off of offs) off();
    },
  };
}

/** The shape a backdrop reads from a model. */
export interface BackdropModel {
  open: boolean;
  progress?: number;
  steps: string[];
}

/** Converts between a legacy data shape and the backdrop model. */
export interface BackdropAdapter<T> {
  toModel(source: T): BackdropModel;
  fromModel(model: BackdropModel, previous?: T): T;
}

/** Builds a reusable adapter from two functions; invalid sources never throw. */
export function createBackdropAdapter<T>(
  toModel: (source: T) => BackdropModel,
  fromModel: (model: BackdropModel, previous?: T) => T,
): BackdropAdapter<T> {
  return {
    toModel(source) {
      try {
        const model = toModel(source);
        return { ...model, steps: [...(model.steps ?? [])] };
      } catch {
        return { open: false, steps: [] };
      }
    },
    fromModel,
  };
}

/** Applies a model to the element. */
export function applyBackdropModel(
  el: WarBackdrop,
  model: BackdropModel,
): void {
  el.open = model.open;
  if (model.progress !== undefined) el.setAttribute('progress', String(model.progress));
  else el.removeAttribute('progress');
  el.setAttribute('steps', model.steps.join(','));
}

/** Ready-made adapter for flat rows such as `{ visible, pct, stepList }`. */
export const flatRowAdapter = createBackdropAdapter<{
  visible: boolean;
  pct?: number;
  stepList?: string;
}>(
  (row) => ({
    open: Boolean(row.visible),
    progress: row.pct,
    steps: (row.stepList ?? '').split(',').filter(Boolean),
  }),
  (model) => ({
    visible: model.open,
    pct: model.progress,
    stepList: model.steps.join(','),
  }),
);

/** Static first view for server rendering: the same markup in every locale and no browser API. */
export function renderBackdropStatic(
  attributes: Record<string, string | boolean> = {},
  tag = 'war-backdrop',
): string {
  const escape = (text: string): string =>
    text
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;');
  const parts = Object.keys(attributes)
    .sort()
    .flatMap((name) => {
      const value = attributes[name];
      if (value === false) return [];
      return [value === true ? name : `${name}="${escape(String(value))}"`];
    });
  return `<${tag}${parts.length ? ' ' + parts.join(' ') : ''}></${tag}>`;
}

/** A signature of the attributes that matter for hydration, to compare server and client output. */
export function backdropHydrationSignature(el: Element): string {
  return [...el.attributes]
    .filter((a) => !a.name.startsWith('data-'))
    .map((a) => `${a.name}=${a.value}`)
    .sort()
    .join('|');
}

/** Registers a backdrop class under another tag; a second call with the same tag is a no-op. */
export function registerBackdropAs(
  tag: string,
  base: CustomElementConstructor,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tag)) registry.define(tag, class extends (base as typeof HTMLElement) {});
  return tag;
}

/** Registers under `${prefix}-backdrop`, so several versions share a page. */
export function registerBackdropWithPrefix(
  prefix: string,
  base: CustomElementConstructor,
  registry: CustomElementRegistry = customElements,
): string {
  return registerBackdropAs(`${prefix}-backdrop`, base, registry);
}

/** Moves a popup to a chosen container; the returned function puts it back and removes an owned container. */
export function mountBackdropPortal(
  el: HTMLElement,
  container: HTMLElement | undefined,
): () => void {
  const doc = el.ownerDocument;
  const owned = !container;
  const target = container ?? doc.body.appendChild(doc.createElement('div'));
  const marker = doc.createComment('war-backdrop-portal');
  el.before(marker);
  target.append(el);
  return () => {
    marker.replaceWith(el);
    if (owned) target.remove();
  };
}

/** Per-feature modules loaded on first use. */
const FEATURES: Record<string, () => Promise<object>> = {
  i18n: () => import('./backdrop-i18n.js'),
  theming: () => import('./backdrop-theming.js'),
  integration: () => import('./backdrop-integration.js'),
  reliability: () => import('./backdrop-reliability.js'),
};
const loaded = new Map<string, Promise<object>>();

/** Names of the lazily loadable feature modules. */
export const BACKDROP_FEATURES = Object.keys(FEATURES);

/** Loads one feature module once; a failure is not cached so a retry can succeed. */
export function loadBackdropFeature(
  name: string,
  loaders: Record<string, () => Promise<object>> = FEATURES,
): Promise<object> {
  const cached = loaded.get(name);
  if (cached && loaders === FEATURES) return cached;
  const load = loaders[name];
  if (!load) return Promise.reject(new Error(`Unknown feature: ${name}`));
  const promise = load();
  if (loaders === FEATURES) {
    loaded.set(name, promise);
    promise.catch(() => loaded.delete(name));
  }
  return promise;
}

/** Test helpers that do not depend on internal markup. */
export const warBackdropTestUtils = {
  setData(el: WarBackdrop, model: Partial<BackdropModel>): void {
    applyBackdropModel(el, {
      open: model.open ?? el.open,
      progress: model.progress,
      steps: model.steps ?? [],
    });
  },
  async interact(
    el: WarBackdrop,
    action: 'show' | 'hide' | 'toggle',
  ): Promise<boolean> {
    if (action === 'show') return el.show();
    if (action === 'hide') return el.hide();
    return el.toggle();
  },
  readState(el: WarBackdrop): { state: string; visible: boolean } {
    return { state: el.state, visible: el.visible };
  },
};
