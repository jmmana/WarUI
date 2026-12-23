import {
  createDataViewState,
  type CoreColumn,
  type CoreSort,
  type CoreStateStore,
  type CoreTransaction,
} from './corestate.js';
import {
  addListener,
  attachPluginActions,
  computeFireForCreateDataView,
  computeNext,
  computeRows,
  destroyView,
  mountView,
  type ViewState,
} from './core-instance.js';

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

export type Listener = (detail?: unknown) => void;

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
  const view: ViewState = {};
  const { has, equal, fire, need } = computeFireForCreateDataView<TItem>(listeners, plugins, options, columns);
  const rows = (): TItem[] =>
    computeRows(store, plugins, has('sort') || has('filter'), instance);
  const render = (): void => {
    if (!view.element) return;
    computeNext<TItem>(rows, options, rendered, equal, stats, view.element);
  };
  const setup = { options, plugins, columns, store, view, render, fire, rendered };

  const instance: CoreInstance<TItem> = {
    store,
    get element() {
      return view.element;
    },
    mount: (target) => mountView(setup, target, instance),
    update(items) {
      store.dispatch({ type: 'setItems', items });
    },
    destroy: () => destroyView(setup, instance),
    on: (event, listener) => addListener(listeners, event, listener),
    hasPlugin: has,
    setSort: (sort) => need('sort') && store.setSort(sort),
    setFilter: (filter) => need('filter') && store.setFilter(filter),
    toggleSelect: (id) => need('selection') && store.toggleSelect(id),
    applyTransaction: (transaction) =>
      fire('transaction-applied', store.applyTransaction(transaction)),
    getRenderStats: () => ({ ...stats }),
  };
  attachPluginActions(instance, plugins);
  return instance;
}
