/** The export of `groupDataSource` lists: what is loaded, or every page of it. */
import { registerDataViewFeatures } from './features.js';
import { msg } from './paging-state.js';
import { exportGroupedView, formatGroupExport, type ExportHost, type ExportRow, type WarDataViewGroupExportOptions } from './groupexport.js';
import { idOf, createNode, pageSize, storeOf, type LazyHost, type WarDataViewLazyGroupState } from './grouplazysource-headers.js';

/** What the async export takes besides the format. */
export interface WarDataViewGroupExportAllOptions extends WarDataViewGroupExportOptions {
  /** Stops the export: no more pages are asked for and the promise rejects. */
  signal?: AbortSignal;
}

/** The server groups as export rows, in drawing order. */
function computeServerRows(
  nodes: WarDataViewLazyGroupState[],
  open: ReadonlySet<string>,
  options: WarDataViewGroupExportOptions,
  level = 0,
  parentKey?: string,
): ExportRow[] {
  return nodes.flatMap((node) => {
    const key = idOf(node.keyPath);
    const collapsed = !open.has(key);
    const hidden = collapsed && options.includeCollapsed === false;
    const group = { ...node, key, level, parentKey, leafCount: node.count, childCount: node.children.length };
    return [
      { group, items: hidden ? [] : node.items, collapsed },
      ...(hidden ? [] : computeServerRows(node.children, open, options, level + 1, key)),
    ];
  });
}

/** Says one line in the live region of the list. */
function updateAnnouncement(host: ExportHost, key: string, fallback: string, params: Record<string, number>): void {
  const live = host as unknown as { announcement: string; requestUpdate(): void };
  live.announcement = msg(host, key, fallback, params);
  live.requestUpdate();
}

/** Emits the progress of an export and announces it each quarter of the way. */
function emitProgress(host: ExportHost, loaded: number, total: number, added: number): void {
  host.emit('group-export-progress', { loaded, total });
  const quarter = Math.floor((loaded * 4) / total);
  if (quarter < 4 && quarter > Math.floor(((loaded - added) * 4) / total))
    updateAnnouncement(host, 'group.exporting', `Exporting: ${loaded} of ${total} rows`, { count: loaded, total });
}

/** Waits for a turn of the event loop, so a long export leaves the page usable. */
const handleNextTurn = (): Promise<void> => new Promise((done) => setTimeout(done));

/**
 * Exports server groups with every page of them, asking the data source for
 * what is missing without changing what the list shows. Emits
 * `group-export-progress` after each page.
 */
async function handleExportAllGroups(
  host: ExportHost,
  options: WarDataViewGroupExportAllOptions,
): Promise<string> {
  const lazy = host as unknown as LazyHost;
  const source = lazy.groupDataSource;
  if (!source) return exportGroupedView(host, options);
  const signal = options.signal ?? new AbortController().signal;
  const params = { sort: lazy.sortDescriptors ?? [], filter: lazy.searchText ?? '', signal };
  const open = storeOf(lazy).open;
  let loaded = 0;
  let total = 0;
  const handleAnswer = async <T>(answer: Promise<T>): Promise<T> => {
    const value = await answer;
    await handleNextTurn();
    signal.throwIfAborted();
    return value;
  };
  const loadItems = async (node: WarDataViewLazyGroupState): Promise<void> => {
    while (node.items.length < node.count) {
      signal.throwIfAborted();
      const result = await handleAnswer(
        source.getGroupItems(node.keyPath, { ...params, offset: node.items.length, limit: pageSize(lazy) }),
      );
      const items = Array.isArray(result) ? result : result.items;
      if (!items.length) return;
      for (const item of items) node.items.push(item);
      loaded += items.length;
      emitProgress(host, loaded, total, items.length);
    }
  };
  const loadLevel = async (keyPath: string[]): Promise<WarDataViewLazyGroupState[]> => {
    signal.throwIfAborted();
    const groups = await handleAnswer(source.getGroups({ ...params, keyPath }));
    const nodes = groups.map((group) => createNode(keyPath, group));
    if (!keyPath.length) total = nodes.reduce((sum, node) => sum + node.count, 0);
    for (const node of nodes) {
      if (options.includeCollapsed === false && !open.has(idOf(node.keyPath))) continue;
      if (node.hasChildren) node.children = await loadLevel(node.keyPath);
      else await loadItems(node);
    }
    return nodes;
  };
  const rows = computeServerRows(await loadLevel([]), open, options);
  updateAnnouncement(host, 'group.exportReady', `Export ready: ${loaded} rows`, { count: loaded });
  return formatGroupExport(rows, options);
}

registerDataViewFeatures({ exportAllGroups: handleExportAllGroups });

export { computeServerRows as serverRows, handleExportAllGroups as exportAllGroups };
