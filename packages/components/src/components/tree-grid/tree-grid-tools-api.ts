import {
  type TreeAggregateFn,
  registerTreeAggregate,
  type TreeAggregateInfo,
} from './tree-rows.js';
import type { TreeScrollToNodeOptions, TreeViewState } from './tree-scale.js';
import type { TreeNode } from './tree-model.js';
import { TreeGridLifecycle } from './tree-grid-lifecycle.js';

/** Public API for aggregates, scrolling, view state, export, import, print and state. */
export abstract class TreeGridToolsApi extends TreeGridLifecycle {
  // ----------------------------------------------------------- public API

  /** Registers a named aggregate usable from any column. */
  registerAggregate(name: string, fn: TreeAggregateFn): void {
    registerTreeAggregate(name, fn);
    this.rowx.refreshAggregates();
  }

  refreshAggregates(): void {
    this.rowx.refreshAggregates();
  }

  getAggregateValue(id: string, field: string): unknown {
    return this.rowx.getAggregateValue(id, field);
  }

  getAggregateInfo(id: string, field: string): TreeAggregateInfo | undefined {
    return this.rowx.getAggregateInfo(id, field);
  }

  pinRow(id: string, side: 'top' | 'bottom' = 'top'): boolean {
    return this.rowx.pinRow(id, side);
  }

  unpinRow(id: string): boolean {
    return this.rowx.unpinRow(id);
  }

  getRowPath(id: string): string {
    return this.rowx.getRowPath(id);
  }

  toggleDetail(id: string, open?: boolean): boolean {
    return this.rowx.toggleDetail(id, open);
  }

  isDetailOpen(id: string): boolean {
    return this.rowx.isDetailOpen(id);
  }

  get scrollTop(): number {
    return this.bodyScroll;
  }

  setScrollTop(top: number, behavior: 'instant' | 'smooth' = 'instant'): void {
    this.bodyScroll = top;
    this.scale.touchAnchor();
    const scroller = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      if (behavior === 'smooth' && typeof scroller.scrollTo === 'function')
        scroller.scrollTo({ top, behavior });
      else scroller.scrollTop = top;
    }
    this.requestUpdate();
  }

  getRenderedRowRange(): { first: number; last: number } {
    return this.scale.getRenderedRowRange();
  }

  get virtualScrollHeight(): number {
    return this.scale.virtualScrollHeight;
  }

  setRowHeight(height: number): Promise<void> {
    return this.scale.setRowHeight(height);
  }

  getRenderedColumnRange(): { first: number; last: number } {
    return this.scale.getRenderedColumnRange();
  }

  getFlatRowCount(): number {
    return this.scale.getFlatRowCount();
  }

  get flattenStats() {
    return this.scale.flattenStats;
  }

  setNodeExpanded(id: string, open: boolean) {
    return this.scale.setNodeExpanded(id, open);
  }

  toggleNode(id: string) {
    return this.scale.toggleNode(id);
  }

  expandToLevel(
    level: number,
    options?: { signal?: AbortSignal; chunkSize?: number },
  ) {
    return this.scale.expandToLevel(level, options);
  }

  scrollToNode(
    id: string,
    options?: TreeScrollToNodeOptions,
  ): Promise<boolean> {
    return this.scale.scrollToNode(id, options);
  }

  ensureNodeVisible(id: string): Promise<boolean> {
    return this.scale.ensureNodeVisible(id);
  }

  getViewState(): TreeViewState {
    return this.scale.getViewState();
  }

  setViewState(
    state: TreeViewState,
    options?: { strategy?: 'anchor' | 'pixel' },
  ) {
    return this.scale.setViewState(state, options);
  }

  get focusedNode(): TreeNode | undefined {
    return this.scale.focusedNode;
  }

  setFocusedNode(id: string): Promise<boolean> {
    return this.scale.setFocusedNode(id);
  }

  navigateToNextVisible(direction: 1 | -1 = 1): string | undefined {
    return this.scale.navigateToNextVisible(direction);
  }

  // ------------------------------------------------- export, import, state
}
