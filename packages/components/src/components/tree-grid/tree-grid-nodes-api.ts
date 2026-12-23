import type {
  TreeNode,
  TreeTransaction,
  TreeTransactionResult,
} from './tree-model.js';
import { TreeExpansion } from './tree-expansion.js';
import type { TreeFilterDefinition } from './tree-query.js';
import { TreeGridIoApi } from './tree-grid-io-api.js';

/** Public API for nodes, expansion, sorting, filtering and search. */
export abstract class TreeGridNodesApi extends TreeGridIoApi {
  getNodeById(id: string): TreeNode | undefined {
    return this.model.getNode(id);
  }

  getRootNodes(): readonly TreeNode[] {
    return [...this.model.roots];
  }

  forEachNode(cb: (node: TreeNode) => void): void {
    this.model.forEachNode(cb);
  }

  walkSubtree(id: string, cb: (node: TreeNode) => boolean | void): void {
    const node = this.model.getNode(id);
    if (node) this.model.walkSubtree(node, cb);
  }

  findNodes(pred: (node: TreeNode) => boolean): TreeNode[] {
    return this.model.findNodes(pred);
  }

  getAncestors(id: string): TreeNode[] {
    return this.model.getAncestors(id);
  }

  isFillerRow(node: TreeNode): boolean {
    return node.filler;
  }

  isLeafNode(id: string): boolean {
    const node = this.model.getNode(id);
    return node ? this.model.isLeafNode(node) : true;
  }

  applyTransaction(tx: TreeTransaction): TreeTransactionResult {
    return this.model.applyTransaction(tx);
  }

  applyTransactionAsync(tx: TreeTransaction): Promise<TreeTransactionResult> {
    return this.model.applyTransactionAsync(tx);
  }

  flushAsyncTransactions(): void {
    this.model.flushAsyncTransactions();
  }

  refreshNode(id: string): Promise<void> {
    return this.model.refreshNode(id);
  }

  invalidateNode(id: string): void {
    this.model.invalidateNode(id);
  }

  invalidateAll(): void {
    this.model.invalidateAll();
  }

  retryNodeLoad(id: string): Promise<void> {
    return this.model.retryNodeLoad(id);
  }

  loadMoreChildren(id: string): Promise<void> {
    return this.server.loadMore(id);
  }

  expandRow(
    id: string,
    source: 'api' | 'keyboard' | 'pointer' | 'reveal' = 'api',
  ): boolean | Promise<boolean> {
    if (!this.a11y.expandRowChecked(id)) return false;
    return this.model.setExpanded(id, true, source);
  }

  collapseRow(
    id: string,
    source: 'api' | 'keyboard' | 'pointer' | 'reveal' = 'api',
  ): boolean | Promise<boolean> {
    return this.model.setExpanded(id, false, source);
  }

  toggleRow(id: string): boolean | Promise<boolean> {
    return this.model.setExpanded(id, !this.model.isExpanded(id), 'api');
  }

  isExpanded(id: string): boolean {
    return this.model.isExpanded(id);
  }

  getExpansionState() {
    return this.model.getExpansionState(this.expansion.focusedId());
  }

  restoreExpansionState(state: {
    expanded?: readonly string[];
    routes?: readonly (readonly string[])[];
  }) {
    return this.model.restoreExpansion(state);
  }

  expandAll(options?: Parameters<TreeExpansion['expandAll']>[0]) {
    return this.expansion.expandAll(options);
  }

  collapseAll(): string[] {
    return this.expansion.collapseAll();
  }

  expandSubtree(id: string, options?: { maxDepth?: number }): string[] {
    return this.expansion.expandSubtree(id, options);
  }

  collapseSubtree(id: string): string[] {
    return this.expansion.collapseSubtree(id);
  }

  cancelBulkExpand(): void {
    this.expansion.cancelBulkExpand();
  }

  revealRow(id: string, options?: Parameters<TreeExpansion['revealRow']>[1]) {
    return this.expansion.revealRow(id, options);
  }

  setExpansionState(state: { expanded?: readonly string[] }) {
    return this.expansion.setState(state);
  }

  clearPersistedExpansion(): void {
    this.expansion.clearPersisted();
  }

  reloadChildren(id: string): Promise<void> {
    return this.model.refreshNode(id);
  }

  invalidateChildren(id: string): void {
    this.model.invalidateNode(id);
  }

  retryChildren(id: string): Promise<void> {
    return this.model.retryNodeLoad(id);
  }

  /** Scrolls so that the row with this key is the first drawn row. */
  scrollToKey(key: string): void {
    const index = this.getRows().findIndex((r) => r.key === key);
    if (index < 0) return;
    this.bodyScroll = this.colsUi.heights(this.getRows()).offset(index);
    const scroller = this.shadowRoot?.querySelector<HTMLElement>('.scroller');
    if (scroller) scroller.scrollTop = this.bodyScroll;
    this.requestUpdate();
  }

  // ---------------------------------------------------- sort and filter API

  getSortModel() {
    return this.query.getSortModel();
  }

  setSortModel(model: readonly unknown[]): boolean {
    return this.query.setSortModel(model, 'api');
  }

  clearSort(): boolean {
    return this.query.clearSort();
  }

  getFilterModel() {
    return this.query.getFilterModel();
  }

  setFilterModel(model: unknown): boolean {
    return this.query.setFilterModel(model, 'api');
  }

  clearFilters(): boolean {
    return this.query.clearFilters();
  }

  registerFilter(name: string, definition: TreeFilterDefinition): void {
    this.query.registerFilter(name, definition);
  }

  refreshFilters(): void {
    this.query.refreshFilters();
  }

  searchNext(): boolean {
    return this.query.searchNext();
  }

  searchPrevious(): boolean {
    return this.query.searchPrevious();
  }

  get activeMatch() {
    return this.query.activeMatch;
  }

  getMatchCount() {
    return this.query.getMatchCount();
  }

  getNodeMatchCount(id: string) {
    return this.query.getNodeMatchCount(id);
  }

  rowFilterState(id: string) {
    return this.query.rowState(id);
  }

  cancelRequest(): void {
    this.query.cancelRequest();
  }

  retryQuery(): Promise<void> {
    return this.query.retryQuery();
  }
}
