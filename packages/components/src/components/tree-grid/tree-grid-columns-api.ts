import type { TreeColumn } from './tree-grid-types.js';
import {
  type TreeColumnType,
  registerTreeColumnType,
  type TreeDensity,
} from './tree-columns.js';
import { devWarn } from '../../base/dev-warn.js';
import { type TreeRow, treeRead, treeStr } from './tree-model.js';
import { TreeGridEditingApi } from './tree-grid-editing-api.js';

/** Grid pointer events and the public column API. */
export abstract class TreeGridColumnsApi extends TreeGridEditingApi {
  protected onGridClick = (event: MouseEvent): void => {
    this.expansion.onClick(event);
    const target = event.target as HTMLElement;
    if (this.editUi.onClick(event)) return;
    if (target.closest('input,select,textarea,[data-custom-editor]')) return;
    const row = target.closest<HTMLElement>('.row[data-key]');
    if (!row || target.closest('[data-toggle],[data-select]')) return;
    const id = row.dataset['key']!;
    if (row.dataset['sticky']) {
      this.scale.onStickyClick(id);
      return;
    }
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    if (this.selection.unit !== 'row') {
      if (cell) this.selection.onCellClick(event, id, cell.dataset['field']!);
      return;
    }
    this.selection.onRowClick(event, id);
  };

  protected onGridKey = (event: KeyboardEvent): void => {
    if (
      this.menu.onKeydown(event) ||
      this.commandRegistry.onKeydown(event) ||
      this.a11y.onKeydown(event) ||
      this.rowx.onKeydown(event) ||
      this.scale.onKeydown(event) ||
      this.dnd.onKeydown(event) ||
      this.editUi.onKeydown(event) ||
      this.clip.onKeydown(event)
    )
      return;
    this.selection.onKeydown(event);
    this.expansion.onKeydown(event);
  };

  protected onGridDbl = (event: MouseEvent): void => {
    if (this.editUi.onDblClick(event)) return;
    this.expansion.onDblClick(event);
  };

  protected onGridFocus = (event: FocusEvent): void => {
    this.expansion.onFocusIn(event);
    this.rowx.onFocusIn(event);
    const fr = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (fr) this.scale.noteFocus(fr.dataset['key']!);
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (row) this.selection.onFocusIn(row.dataset['key']!);
  };

  protected onGridDown = (event: MouseEvent): void => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (cell && row)
      this.selection.onCellDown(
        event,
        row.dataset['key']!,
        cell.dataset['field']!,
      );
  };

  protected onGridOver = (event: MouseEvent): void => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (cell && row)
      this.selection.onCellOver(row.dataset['key']!, cell.dataset['field']!);
  };

  /** Marks the search matches inside a custom cell renderer. */
  highlight(text: string): unknown {
    return this.query.highlight(text);
  }

  /** Field names of the shown columns, in order. */
  fieldsInOrder(): string[] {
    return this.colsUi.cols.leaves().map((l) => l.id);
  }

  // --- columns (A03)
  static registerColumnType(
    name: string,
    type: TreeColumnType,
    options: { override?: boolean } = {},
  ): boolean {
    return registerTreeColumnType(name, type, {
      ...options,
      warn: (m) => devWarn('war-tree-grid', m, true),
    });
  }

  setColumnWidth(id: string, width: number): number {
    return this.colsUi.cols.setWidth(
      id,
      width,
      this.resizeMode ?? 'expand',
      this.colsUi.width(),
    );
  }

  getColumnLayout() {
    const { widths, scroll } = this.colsUi.layout();
    return { widths: Object.fromEntries(widths), scroll };
  }

  autoSizeColumn(id: string): number {
    return this.colsUi.autoSizeColumn(id);
  }

  autoSizeColumns(): Promise<Record<string, number>> {
    return this.colsUi.autoSizeColumns();
  }

  moveColumn(id: string, index: number): boolean {
    const from = this.colsUi.cols.siblingIds(id).indexOf(id);
    this.colsUi.fire('column-reorder-start', { id, from });
    const ok = this.colsUi.cols.move(id, index);
    this.colsUi.fire('column-reorder-end', { id, from, to: ok ? index : from });
    return ok;
  }

  pinColumn(id: string, side: 'left' | 'right' = 'left'): void {
    this.colsUi.pin(id, side);
  }

  unpinColumn(id: string): void {
    this.colsUi.cols.unpin(id);
  }

  setColumnVisible(id: string, visible: boolean): boolean {
    return this.colsUi.cols.setVisible(id, visible);
  }

  showColumnChooser(open = true): void {
    this.colsUi.chooserOpen = open;
    this.requestUpdate();
  }

  toggleColumnGroup(id: string): boolean {
    return this.colsUi.cols.toggleGroup(id);
  }

  getColumnState() {
    return this.colsUi.cols.getState();
  }

  applyColumnState(state: unknown) {
    return this.colsUi.cols.applyState(state);
  }

  resetColumnState(): void {
    this.colsUi.cols.reset();
  }

  getFooterValues(): Record<string, unknown> {
    return this.colsUi.getFooterValues(this.getRows());
  }

  refreshRowHeights(): void {
    this.colsUi.refreshRowHeights();
  }

  resetRowHeights(): void {
    this.colsUi.resetRowHeights();
  }

  scrollToRow(index: number): void {
    const key = this.getRows()[index]?.key;
    if (key) this.scrollToKey(key);
  }

  registerDensity(name: string, density: TreeDensity): void {
    this.colsUi.registerDensity(name, density);
  }

  getDirtyAggregateIds(): string[] {
    return [...this.model.dirtyAggregates];
  }

  getRecalcCount(): number {
    return this.model.recalcCount;
  }

  getChildrenCallCount(row: unknown): number {
    return this.model.childrenCalls.get(row) ?? 0;
  }

  // ---------------------------------------------------------------- render

  /** Definitions of the visible leaf columns, in display order. */
  protected get shownColumns(): readonly TreeColumn[] {
    return this.colsUi.cols.leaves().map((l) => ({ ...l.def, id: l.id }));
  }

  protected get checkboxFirst(): boolean {
    return this.checkboxColumnPosition !== 'afterTree';
  }

  /** The id of the column that draws the tree. */
  get treeField(): string {
    const leaves = this.colsUi.cols.leaves();
    const all = this.colsUi.cols.leaves(true);
    const named = (x?: string) =>
      all.find((l) => l.id === x || l.field === x)?.id;
    const wanted =
      named(this.treeColumn) ?? all.find((l) => l.def.isTreeColumn)?.id;
    return this.expansion.treeField(
      leaves.map((l) => l.id),
      all.map((l) => l.id),
      wanted,
    );
  }

  /** The rows to draw; cached until the model changes. */
  getRows(): TreeRow[] {
    return this.model.rows();
  }

  protected cellText(row: unknown, field: string): string {
    const value = treeRead(row, field);
    if (value === undefined || value === null) return '';
    return treeStr(value);
  }
}
