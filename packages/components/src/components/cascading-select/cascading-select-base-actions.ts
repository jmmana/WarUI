import { type CascadingNode } from './cascading-model.js';
import { expand, select, recent, clearRecent, selectBranch, selectAll, expandTo, scrollToOption } from './cascading-select-popup.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import { setOptions, loadMore, retry, reload, invalidate, clearCache, handleCancel, whenIdle, handleDispose, memoryStats, nodeStats, pathValues, pathCacheSize, clearPathCache, getMetrics, renderStats, loadModule, buildIndex, indexStats } from './cascading-select-loading.js';
import { searchAsync, cancel, search } from './cascading-select-search.js';
import { CascadingSelectLifecycleBase } from './cascading-select-base-lifecycle.js';

/** Holds the expansion, selection, loading and search methods of the cascading select. */
export class CascadingSelectActionsBase extends CascadingSelectLifecycleBase {
  async expand(node: CascadingNode, userInitiated = true): Promise<void> { return expand(getCascadingSelectHost(this), node, userInitiated); }

  select(node: CascadingNode): void { select(getCascadingSelectHost(this), node); }

  get recent(): CascadingNode[] { return recent(getCascadingSelectHost(this)); }

  clearRecent(): void { clearRecent(getCascadingSelectHost(this)); }

  selectBranch(path: readonly unknown[]): void { selectBranch(getCascadingSelectHost(this), path); }

  selectAll(): void { selectAll(getCascadingSelectHost(this)); }

  async expandTo(path: readonly unknown[], emit = true,): Promise<CascadingNode | undefined> { return expandTo(getCascadingSelectHost(this), path, emit); }

  scrollToOption(path: readonly unknown[]): void { scrollToOption(getCascadingSelectHost(this), path); }

  setOptions(options: readonly unknown[]): void { setOptions(getCascadingSelectHost(this), options); }

  loadMore(path?: readonly unknown[]): void { loadMore(getCascadingSelectHost(this), path); }

  retry(): void { retry(getCascadingSelectHost(this)); }

  reload(path?: readonly unknown[]): void { reload(getCascadingSelectHost(this), path); }

  invalidate(path?: readonly unknown[]): void { invalidate(getCascadingSelectHost(this), path); }

  clearCache(): void { clearCache(getCascadingSelectHost(this)); }

  cancelPending(): void { handleCancel(getCascadingSelectHost(this)); }

  whenIdle(): Promise<void> { return whenIdle(getCascadingSelectHost(this)); }

  dispose(): void { handleDispose(getCascadingSelectHost(this)); }

  memoryStats(): { nodes: number; cached: number; controllers: number } { return memoryStats(getCascadingSelectHost(this)); }

  nodeStats(): { built: number; loaded: number } { return nodeStats(getCascadingSelectHost(this)); }

  /** Values of a node's path, cached per node. */
  pathValues(node: CascadingNode): unknown[] { return pathValues(getCascadingSelectHost(this), node); }

  get pathCacheSize(): number { return pathCacheSize(getCascadingSelectHost(this)); }

  clearPathCache(): void { clearPathCache(getCascadingSelectHost(this)); }

  /** Searches in time slices so the page stays responsive; can be cancelled. */
  async searchAsync(text: string, options: { onProgress?: (done: number, total: number) => void } = {},): Promise<CascadingNode[]> { return searchAsync(getCascadingSelectHost(this), text, options); }

  cancel(): void { cancel(getCascadingSelectHost(this)); }

  getMetrics(): { renders: number; nodes: number; indexMs: number } { return getMetrics(getCascadingSelectHost(this)); }

  get renderStats(): { renders: number; lastMs: number } { return renderStats(getCascadingSelectHost(this)); }

  async loadModule(name: string): Promise<void> { return loadModule(getCascadingSelectHost(this), name); }

  buildIndex(): number { return buildIndex(getCascadingSelectHost(this)); }

  get indexStats(): { entries: number; ms: number } { return indexStats(getCascadingSelectHost(this)); }

  search(text: string): void { search(getCascadingSelectHost(this), text); }
}
