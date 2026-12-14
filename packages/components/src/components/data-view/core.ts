import {
  createDataViewState,
  type CoreColumn,
  type CoreSort,
  type CoreStateStore,
  type CoreTransaction,
} from './corestate.js';

export const PLUGIN_API_VERSION = 1;

export interface WarDataViewPlugin<
  TItem extends Record<string, unknown> = Record<string, unknown>,
> {
  name: string;
  pluginApiVersion?: number;
  dependsOn?: string[];
  /** Extra state slice owned by the plugin. */
  state?: Record<string, unknown>;
  actions?: Record<
    string,
    (instance: CoreInstance<TItem>, ...args: never[]) => unknown
  >;
  transformRows?: (rows: TItem[], instance: CoreInstance<TItem>) => TItem[];
  decorateColumns?: (columns: CoreColumn<TItem>[]) => CoreColumn<TItem>[];
  onInit?: (instance: CoreInstance<TItem>) => void;
  onDestroy?: (instance: CoreInstance<TItem>) => void;
}

export function definePlugin<
  TItem extends Record<string, unknown> = Record<string, unknown>,
>(plugin: WarDataViewPlugin<TItem>): WarDataViewPlugin<TItem> {
  if (!plugin.name) throw new Error('WarDataView: a plugin needs a name');
  if (plugin.pluginApiVersion && plugin.pluginApiVersion !== PLUGIN_API_VERSION)
    throw new Error(
      `WarDataView: plugin "${plugin.name}" targets plugin API ${plugin.pluginApiVersion}, core provides ${PLUGIN_API_VERSION}`,
    );
  return { pluginApiVersion: PLUGIN_API_VERSION, ...plugin };
}

export const sortPlugin = definePlugin({ name: 'sort' });
export const filterPlugin = definePlugin({ name: 'filter' });
export const selectionPlugin = definePlugin({ name: 'selection' });
export const groupingPlugin = definePlugin({ name: 'grouping' });
export const virtualPlugin = definePlugin({ name: 'virtual' });
export const workerPlugin = definePlugin({
  name: 'worker',
  dependsOn: ['sort'],
});

export interface DataViewOptions<TItem extends Record<string, unknown>> {
  items: TItem[];
  columns: CoreColumn<TItem>[];
  getItemId: (item: TItem) => string | number;
  plugins?: WarDataViewPlugin<TItem>[];
  layout?: string;
  /** Skip re-rendering rows that compare equal. */
  memo?: boolean;
  areItemsEqual?: (a: TItem, b: TItem) => boolean;
  debug?: { highlightRenders?: boolean };
}

export interface RenderStats {
  renders: number;
  rowsRendered: number;
  rowsSkipped: number;
}

type Listener = (detail?: unknown) => void;

export interface CoreInstance<TItem extends Record<string, unknown>> {
  readonly store: CoreStateStore<TItem>;
  mount(container: HTMLElement): void;
  update(items: TItem[]): void;
  destroy(): void;
  on(event: string, listener: Listener): () => void;
  hasPlugin(name: string): boolean;
  setSort(sort: CoreSort[]): void;
  setFilter(filter: string): void;
  toggleSelect(id: string | number): void;
  applyTransaction(transaction: CoreTransaction<TItem>): void;
  getRenderStats(): RenderStats;
  readonly element: HTMLElement | undefined;
}

const dev = (): boolean =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env
    ?.NODE_ENV !== 'production';

/** Orders plugins so dependencies come first; throws on a missing or circular dependency. */
export function resolvePlugins<TItem extends Record<string, unknown>>(
  plugins: WarDataViewPlugin<TItem>[],
): WarDataViewPlugin<TItem>[] {
  const byName = new Map(plugins.map((plugin) => [plugin.name, plugin]));
  const ordered: WarDataViewPlugin<TItem>[] = [];
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (plugin: WarDataViewPlugin<TItem>): void => {
    if (done.has(plugin.name)) return;
    if (visiting.has(plugin.name))
      throw new Error(
        `WarDataView: circular plugin dependency at "${plugin.name}"`,
      );
    visiting.add(plugin.name);
    for (const dependency of plugin.dependsOn ?? []) {
      const found = byName.get(dependency);
      if (!found)
        throw new Error(
          `WarDataView: plugin "${plugin.name}" needs plugin "${dependency}"`,
        );
      visit(found);
    }
    visiting.delete(plugin.name);
    done.add(plugin.name);
    ordered.push(plugin);
  };
  plugins.forEach(visit);
  return ordered;
}

/** Framework-agnostic entry: a store, a plugin pipeline and a thin mount of war-data-view. */
export function createDataView<TItem extends Record<string, unknown>>(
  options: DataViewOptions<TItem>,
): CoreInstance<TItem> {
  const plugins = resolvePlugins(options.plugins ?? []);
  const columns = plugins.reduce(
    (list, plugin) => plugin.decorateColumns?.(list) ?? list,
    options.columns,
  );
  const store = createDataViewState<TItem>({
    items: options.items,
    columns,
    getItemId: options.getItemId,
  });
  const listeners = new Map<string, Set<Listener>>();
  const stats: RenderStats = { renders: 0, rowsRendered: 0, rowsSkipped: 0 };
  const rendered = new Map<string | number, TItem>();
  let element: HTMLElement | undefined;
  let container: HTMLElement | undefined;
  let stop: (() => void) | undefined;

  const fire = (event: string, detail?: unknown): void => {
    for (const listener of listeners.get(event) ?? []) listener(detail);
  };
  const has = (name: string): boolean => plugins.some((p) => p.name === name);
  const need = (name: string): boolean => {
    if (has(name)) return true;
    if (dev())
      console.warn(
        `WarDataView: the "${name}" plugin is not installed; the call was ignored.`,
      );
    return false;
  };
  const equal =
    options.areItemsEqual ??
    ((a: TItem, b: TItem): boolean =>
      a === b ||
      columns.every((column) =>
        (column.deps ?? [column.field]).every((dep) =>
          Object.is(a[dep], b[dep]),
        ),
      ));

  const rows = (): TItem[] => {
    const list =
      has('sort') || has('filter')
        ? store.getRowModel().map((row) => row.item)
        : store.getSnapshot().items;
    return plugins.reduce(
      (acc, plugin) => plugin.transformRows?.(acc, instance) ?? acc,
      list,
    );
  };

  const render = (): void => {
    if (!element) return;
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
    (element as unknown as { data: unknown }).data = next;
  };

  const instance: CoreInstance<TItem> = {
    store,
    get element() {
      return element;
    },
    mount(target) {
      if (element) {
        if (dev())
          console.warn('WarDataView: mount() was called twice; ignored.');
        return;
      }
      container = target;
      element = target.ownerDocument.createElement('war-data-view');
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
      stop = store.subscribe(render);
      render();
      for (const plugin of plugins) plugin.onInit?.(instance);
      fire('ready');
    },
    update(items) {
      store.dispatch({ type: 'setItems', items });
    },
    destroy() {
      if (!element) return;
      const hadFocus = element.contains(element.ownerDocument.activeElement);
      for (const plugin of [...plugins].reverse()) plugin.onDestroy?.(instance);
      stop?.();
      element.remove();
      if (hadFocus) container?.focus?.();
      element = undefined;
      container = undefined;
      rendered.clear();
      fire('destroy');
    },
    on(event, listener) {
      const set = listeners.get(event) ?? new Set<Listener>();
      listeners.set(event, set);
      set.add(listener);
      return () => set.delete(listener);
    },
    hasPlugin: has,
    setSort: (sort) => need('sort') && store.setSort(sort),
    setFilter: (filter) => need('filter') && store.setFilter(filter),
    toggleSelect: (id) => need('selection') && store.toggleSelect(id),
    applyTransaction(transaction) {
      const summary = store.applyTransaction(transaction);
      fire('transaction-applied', summary);
    },
    getRenderStats: () => ({ ...stats }),
  };
  for (const plugin of plugins) {
    for (const [name, action] of Object.entries(plugin.actions ?? {}))
      (instance as unknown as Record<string, unknown>)[name] = (
        ...args: never[]
      ) => action(instance, ...args);
  }
  return instance;
}
