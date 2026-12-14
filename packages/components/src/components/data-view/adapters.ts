/**
 * DATA-A13-F02..F09: framework adapter helpers. Dependency-free, opt-in.
 */
export interface PackageManifest {
  name?: string;
  license?: string;
  sideEffects?: boolean | string[];
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

export interface DependencyAudit {
  ok: boolean;
  problems: string[];
}

type Listener<T> = (value: T) => void;

/** F02: create a configured war-data-view element with typed events. */
export function createDataViewElement(
  props: Record<string, unknown> = {},
  events: Record<string, (event: CustomEvent) => void> = {},
  doc: Document = document,
): HTMLElement {
  const element = doc.createElement('war-data-view');
  Object.assign(element, props);
  for (const [name, handler] of Object.entries(events))
    element.addEventListener(name, handler as EventListener);
  return element;
}

/** F03/F04/F05: which generated wrapper source mentions the element. */
export function wrapperSourceOk(source: string, tag = 'war-data-view') {
  return source.includes('WarDataView') && source.includes(tag.slice('war-'.length));
}

/** F06: Svelte store contract (subscribe/set/update), no dependency. */
export function createDataViewStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<Listener<T>>();
  const set = (next: T) => {
    if (Object.is(next, value)) return;
    value = next;
    for (const listener of [...listeners]) listener(value);
  };
  return {
    subscribe(listener: Listener<T>) {
      listeners.add(listener);
      listener(value);
      return () => {
        listeners.delete(listener);
      };
    },
    set,
    update(change: (current: T) => T) {
      set(change(value));
    },
    get: () => value,
  };
}

/** F07: Solid-style signal pair (getter, setter) with effect subscription. */
export function createWarDataView<T>(initial: T) {
  const store = createDataViewStore(initial);
  const setter = (next: T | ((current: T) => T)) => {
    store.set(
      typeof next === 'function' ? (next as (c: T) => T)(store.get()) : next,
    );
  };
  return [
    () => store.get(),
    setter,
    (listener: Listener<T>) => store.subscribe(listener),
  ] as const;
}

/** F09: zero runtime dependency policy for the core, peers for adapters. */
export function auditDependencies(
  manifest: PackageManifest,
  kind: 'core' | 'adapter',
  framework?: string,
): DependencyAudit {
  const problems: string[] = [];
  const runtime = Object.keys(manifest.dependencies ?? {});
  if (kind === 'core' && runtime.length)
    problems.push(`runtime dependencies: ${runtime.join(', ')}`);
  if (kind === 'adapter') {
    if (framework && !(framework in (manifest.peerDependencies ?? {})))
      problems.push(`missing peer ${framework}`);
    if (framework && framework in (manifest.dependencies ?? {}))
      problems.push(`${framework} must be a peer`);
  }
  return { ok: problems.length === 0, problems };
}
