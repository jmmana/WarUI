import {
  type TreeSelectOptions,
  TreeSelection,
  type TreeCellRange,
} from './tree-selection.js';
import { type TreeNavigationMode, TreeA11y } from './tree-a11y.js';
import { TreeIntl, TREE_PARTS } from './tree-intl.js';
import { TreeGridNodesApi } from './tree-grid-nodes-api.js';

/** Public API for selection, cell editing starts, accessibility, messages and themes. */
export abstract class TreeGridSelectionApi extends TreeGridNodesApi {
  // ------------------------------------------------------- selection API

  selectRows(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.selectRows(keys, options);
  }

  deselectRows(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.deselectRows(keys, options);
  }

  toggleRowSelection(key: string, options?: TreeSelectOptions) {
    return this.selection.toggleRow(key, options);
  }

  setSelection(keys: readonly string[], options?: TreeSelectOptions) {
    return this.selection.setSelection(keys, options);
  }

  clearSelection(): boolean {
    return this.selection.clearSelection();
  }

  selectSubtree(id: string, options?: TreeSelectOptions) {
    return this.selection.selectSubtree(id, options);
  }

  isRowSelected(key: string): boolean {
    return this.selection.isRowSelected(key);
  }

  getSelectedKeys(options?: { includeHidden?: boolean }) {
    return this.selection.getSelectedKeys(options);
  }

  getSelectedRows(options?: { includeHidden?: boolean }) {
    return this.selection.getSelectedRows(options);
  }

  getCheckState(key: string) {
    return this.selection.getCheckState(key);
  }

  indeterminateKeys() {
    return this.selection.indeterminateKeys();
  }

  selectAll(options?: Parameters<TreeSelection['selectAll']>[0]) {
    return this.selection.selectAll(options);
  }

  deselectAll(options?: Parameters<TreeSelection['deselectAll']>[0]) {
    return this.selection.deselectAll(options);
  }

  getSelectionModel() {
    return this.selection.getSelectionModel();
  }

  getSelectionState() {
    return this.selection.getSelectionState();
  }

  setSelectionState(
    state: unknown,
    options?: { unknownKeys?: 'ignore' | 'keep' | 'report' },
  ) {
    return this.selection.setSelectionState(state, options);
  }

  resolveSelection(options?: { load?: boolean }) {
    return this.selection.resolveSelection(options);
  }

  getSelectionSummary(
    options?: Parameters<TreeSelection['getSelectionSummary']>[0],
  ) {
    return this.selection.getSelectionSummary(options);
  }

  getSelectedDescendantCount(id: string) {
    return this.selection.getSelectedDescendantCount(id);
  }

  expandToSelection() {
    return this.selection.expandToSelection();
  }

  selectCell(rowKey: string, columnId: string, options?: { toggle?: boolean }) {
    this.selection.selectCell(rowKey, columnId, options);
  }

  getSelectedCells() {
    return this.selection.getSelectedCells();
  }

  addRange(range: TreeCellRange) {
    this.selection.addRange(range);
  }

  clearRanges() {
    this.selection.clearRanges();
  }

  getSelectedRanges() {
    return this.selection.getSelectedRanges();
  }

  setCascadeMode(
    mode: 'cascade' | 'independent',
    options: {
      direction?: 'both' | 'down' | 'up';
      onChange?: 'keep' | 'recompute' | 'clear';
    } = {},
  ): void {
    const keys = this.selection.getSelectedKeys();
    this.cascadeMode = mode;
    if (options.direction) this.cascadeDirection = options.direction;
    if (options.onChange === 'clear') this.selection.clearSelection('mode');
    else if (options.onChange === 'recompute')
      this.selection.setSelection(keys, { source: 'mode', cascade: false });
    this.requestUpdate();
  }

  // ------------------------------------------------------------ editing API
  startCellEdit(id: string, column: string): boolean {
    return this.editUi.startCell(id, column);
  }

  stopCellEdit(): boolean | Promise<boolean> {
    return this.editUi.stopCell();
  }

  cancelCellEdit(): boolean {
    return this.editUi.cancelCell();
  }

  startRowEdit(id: string): boolean {
    return this.editUi.startRow(id);
  }

  commitRowEdit(id: string): boolean | Promise<boolean> {
    return this.editUi.commitRow(id);
  }

  cancelRowEdit(id: string): boolean {
    return this.editUi.cancelRow(id);
  }

  focusCell(id: string, column: string): boolean {
    if (this.editUi.focusCell(id, column)) {
      this.expansion.setFocus(id, column);
      this.emit('cell-focus', { rowId: id, colId: column, source: 'api' });
      return true;
    }
    return this.a11y.focusCell(id, column);
  }

  get focusedCell() {
    return this.a11y.focusedCell;
  }

  setNavigationMode(mode: TreeNavigationMode): void {
    this.a11y.setNavigationMode(mode);
  }

  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    this.a11y.say(message, 'custom', politeness);
  }

  getRowAriaAttributes(id: string) {
    return this.a11y.getRowAriaAttributes(id);
  }

  getAccessibilityTree() {
    return this.a11y.getAccessibilityTree();
  }

  get expandedRowIds(): string[] {
    return this.a11y.expandedRowIds;
  }

  openKeyboardHelp(): void {
    this.a11y.openKeyboardHelp();
  }

  closeKeyboardHelp(): void {
    this.a11y.closeKeyboardHelp();
  }

  getKeyBindings() {
    return this.a11y.getKeyBindings();
  }

  moveRow(
    id: string,
    targetId: string,
    position?: 'before' | 'after' | 'inside',
  ) {
    return this.a11y.moveRow(id, targetId, position);
  }

  getMoveAvailability(
    id: string,
    action: 'up' | 'down' | 'indent' | 'outdent',
  ) {
    return this.a11y.getMoveAvailability(id, action);
  }

  get effectiveMotion() {
    return this.a11y.effectiveMotion();
  }

  formatMessage(
    template: string,
    vars?: Record<string, string | number>,
    options?: { escape?: boolean },
  ) {
    return this.intl.formatMessage(template, vars, options);
  }

  registerIcon(name: string, source: Parameters<TreeIntl['registerIcon']>[1]) {
    this.intl.registerIcon(name, source);
  }

  exportThemeCss(selector?: string) {
    return this.intl.exportThemeCss(selector);
  }

  importThemeCss(css: string) {
    return this.intl.importThemeCss(css);
  }

  getContrastReport() {
    return this.intl.contrastReport();
  }

  getParts() {
    return TREE_PARTS;
  }

  getComputedTokens() {
    return this.intl.getComputedTokens();
  }

  getKeyMap() {
    return this.intl.keyMap();
  }

  getLogicalScroll() {
    return this.intl.logicalScroll();
  }

  setLogicalScroll(distance: number) {
    this.intl.setLogicalScroll(distance);
  }

  setLocale(locale: string) {
    this.intl.setLocale(locale);
  }

  get api() {
    return this.apiState.api;
  }

  getMessage(key: string, vars?: Record<string, string | number>) {
    return this.intl.getMessage(key, vars);
  }

  runA11yAudit(options?: Parameters<TreeA11y['runA11yAudit']>[0]) {
    return this.a11y.runA11yAudit(options);
  }

  exportA11yReport(format?: 'json' | 'csv' | 'markdown') {
    return this.a11y.exportA11yReport(format);
  }
}
