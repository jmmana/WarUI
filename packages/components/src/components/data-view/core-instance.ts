import type { CoreColumn, CoreStateStore } from './corestate.js';
import type {
  CoreInstance,
  DataViewOptions,
  Listener,
  RenderStats,
  WarDataViewPlugin,
} from './core.js';

export const dev = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV !== 'production';

/** Row list for the view: the sorted/filtered model or the raw snapshot, then plugin transforms. */
export function computeRows<TItem extends Record<string, unknown>>(
  store: CoreStateStore<TItem>,
  plugins: WarDataViewPlugin<TItem>[],
  useModel: boolean,
  instance: CoreInstance<TItem>,
): TItem[] {
  const list = useModel
    ? store.getRowModel().map((row) => row.item)
    : store.getSnapshot().items;
  return plugins.reduce(
    (acc, plugin) => plugin.transformRows?.(acc, instance) ?? acc,
    list,
  );
}

/** Creates the war-data-view element, applies the core props and appends it. */
export function createDataViewElement<TItem extends Record<string, unknown>>(
  target: HTMLElement,
  options: DataViewOptions<TItem>,
  columns: CoreColumn<TItem>[],
): HTMLElement {
  const element = target.ownerDocument.createElement('war-data-view');
  const props = element as unknown as Record<string, unknown>;
  props.keyField = 'id';
  props.keyFn = (item: TItem) => options.getItemId(item);
  props.rowColumns = columns.map((c) => ({
    field: c.field,
    header: c.header,
  }));
  if (options.layout) element.setAttribute('layout', options.layout);
  if (options.debug?.highlightRenders)
    element.setAttribute('data-war-debug-renders', '');
  target.append(element);
  return element;
}

/** Binds each plugin action onto the instance. */
export function attachPluginActions<TItem extends Record<string, unknown>>(
  instance: CoreInstance<TItem>,
  plugins: WarDataViewPlugin<TItem>[],
): void {
  for (const plugin of plugins) {
    for (const [name, action] of Object.entries(plugin.actions ?? {}))
      (instance as unknown as Record<string, unknown>)[name] = (
        ...args: never[]
      ) => action(instance, ...args);
  }
}

export function computeNext<TItem extends Record<string, unknown>>(rows: () => TItem[], options: DataViewOptions<TItem>, rendered: Map<string | number, TItem>, equal: (a: TItem, b: TItem) => boolean, stats: RenderStats, element: HTMLElement) {
  const next: TItem[] = [];
  for (const item of rows()) {
    const id = options.getItemId(item);
    const previous = rendered.get(id);
    if (options.memo !== false && previous && equal(previous, item)) {
      next.push(previous);
      stats.rowsSkipped++;
    } else {
      next.push(item);
      stats.rowsRendered++;
      rendered.set(id, item);
    }
  }
  stats.renders++;
  (element as unknown as { data: unknown; }).data = next;
}

export function computeFireForCreateDataView<TItem extends Record<string, unknown>>(listeners: Map<string, Set<Listener>>, plugins: WarDataViewPlugin<TItem>[], options: DataViewOptions<TItem>, columns: CoreColumn<TItem>[]) {
  const fire = (event: string, detail?: unknown): void => {
    for (const listener of listeners.get(event) ?? []) listener(detail);
  };
  const has = (name: string): boolean => plugins.some((p) => p.name === name);
  const need = (name: string): boolean => {
    if (has(name)) return true;
    if (dev())
      console.warn(
        `WarDataView: the "${name}" plugin is not installed; the call was ignored.`
      );
    return false;
  };
  const equal = options.areItemsEqual ??
    ((a: TItem, b: TItem): boolean => a === b ||
      columns.every((column) => (column.deps ?? [column.field]).every((dep) => Object.is(a[dep], b[dep])
      )
      ));
  return { has, equal, fire, need };
}

export type ViewState = {
  element?: HTMLElement;
  container?: HTMLElement;
  stop?: () => void;
};

type ViewSetup<TItem extends Record<string, unknown>> = {
  options: DataViewOptions<TItem>;
  plugins: WarDataViewPlugin<TItem>[];
  columns: CoreColumn<TItem>[];
  store: CoreStateStore<TItem>;
  view: ViewState;
  render: () => void;
  fire: (event: string, detail?: unknown) => void;
  rendered: Map<string | number, TItem>;
};

/** Mounts the element once, subscribes to the store and runs plugin onInit. */
export function mountView<TItem extends Record<string, unknown>>(
  setup: ViewSetup<TItem>,
  target: HTMLElement,
  instance: CoreInstance<TItem>,
): void {
  const { options, plugins, columns, store, view, render, fire } = setup;
  if (view.element) {
    if (dev()) console.warn('WarDataView: mount() was called twice; ignored.');
    return;
  }
  view.container = target;
  view.element = createDataViewElement(target, options, columns);
  view.stop = store.subscribe(render);
  render();
  for (const plugin of plugins) plugin.onInit?.(instance);
  fire('ready');
}

/** Tears the view down: plugin onDestroy, unsubscribe, remove, restore focus. */
export function destroyView<TItem extends Record<string, unknown>>(
  setup: ViewSetup<TItem>,
  instance: CoreInstance<TItem>,
): void {
  const { plugins, view, rendered, fire } = setup;
  const element = view.element;
  if (!element) return;
  const hadFocus = element.contains(element.ownerDocument.activeElement);
  for (const plugin of [...plugins].reverse()) plugin.onDestroy?.(instance);
  view.stop?.();
  element.remove();
  if (hadFocus) view.container?.focus?.();
  view.element = undefined;
  view.container = undefined;
  rendered.clear();
  fire('destroy');
}

/** Registers a listener for an event; returns the unsubscribe function. */
export function addListener(
  listeners: Map<string, Set<Listener>>,
  event: string,
  listener: Listener,
): () => boolean {
  const set = listeners.get(event) ?? new Set<Listener>();
  listeners.set(event, set);
  set.add(listener);
  return () => set.delete(listener);
}
