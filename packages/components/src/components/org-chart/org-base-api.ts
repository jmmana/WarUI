import { OrgBaseLifecycle } from './org-base-lifecycle.js';
import { css } from 'lit';
import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { printPages, type WarOrgChartPage } from './org-layout.js';
import type { WarOrgChartRelations, WarOrgChartStats, WarOrgChartSummaryItem, WarOrgChartTourStep, WarOrgChartUsage, WarOrgChartDiff } from './org-types.js';
import { getOrgChartHost } from './org-host.js';
import { node } from './org-nodes.js';
import { getStats, getLayers, getSpanIssues, relations, tracePath, getDiff, getUsage, getSuccessionGaps, getSummary, exportChartTokens } from './org-analytics.js';
import { isCollapsed, toggle, expandAll, collapseAll, setDepth, setRoot, focusNode, startTour, tourPosition, stepTour, endTour, startEdit, finishEdit, highlightPath, search } from './org-navigation.js';
import { effectiveZoom, origin, zoomIn, zoomOut, fit, getRecords, apply, add, edit, removeNode, move, canUndo, canRedo, undo, redo, startScenario, inScenario, commit, discard, exportData, importData } from './org-mutations.js';
import { treeKey, onPan, onDrag, target_, getPrintPages, getActionLinks, runAction, getTableRows, columnsOf, editCell, sortTable } from './org-interaction.js';

/** API pública de analítica, colapso, visitas guiadas, mutaciones, impresión e interacción de `WarOrgChart`. */
export class OrgBaseApi extends OrgBaseLifecycle {
  private treeKey(event: KeyboardEvent): void { treeKey(getOrgChartHost(this), event); }

  getStats(): WarOrgChartStats { return getStats(getOrgChartHost(this)); }

  /** Count of nodes and average span of control at each level. */
  getLayers(): { level: number; count: number; averageSpan: number }[] { return getLayers(getOrgChartHost(this)); }

  /** Managers outside `spanLimits`. */
  getSpanIssues(): { key: string; span: number; kind: 'wide' | 'narrow' }[] { return getSpanIssues(getOrgChartHost(this)); }

  relations(key: string): WarOrgChartRelations { return relations(getOrgChartHost(this), key); }

  /** Keys from one node to another through their closest common manager. */
  tracePath(from: string, to: string): string[] { return tracePath(getOrgChartHost(this), from, to); }

  /** Added, removed and re-parented nodes against `compareData`. */
  getDiff(): WarOrgChartDiff { return getDiff(getOrgChartHost(this)); }

  getUsage(): WarOrgChartUsage { return getUsage(getOrgChartHost(this)); }

  isCollapsed(key: string): boolean { return isCollapsed(getOrgChartHost(this), key); }

  toggle(key: string, open?: boolean): void { toggle(getOrgChartHost(this), key, open); }

  expandAll(): void { expandAll(getOrgChartHost(this)); }

  collapseAll(): void { collapseAll(getOrgChartHost(this)); }

  setDepth(levels: number): void { setDepth(getOrgChartHost(this), levels); }

  /** Shows only the branch under a node, or everything for an empty key. */
  setRoot(key: string): void { setRoot(getOrgChartHost(this), key); }

  /** Expands the managers above a node, selects it and centres it. */
  focusNode(key: string): void { focusNode(getOrgChartHost(this), key); }

  /** Managers that have no successor named, when `successors` is set. */
  getSuccessionGaps(): string[] { return getSuccessionGaps(getOrgChartHost(this)); }

  /** The totals of the summary strip. */
  getSummary(): Record<WarOrgChartSummaryItem, number> { return getSummary(getOrgChartHost(this)); }

  /** The theme tokens the chart draws with, as resolved values or a CSS block. */
  exportChartTokens(format: 'object' | 'css' = 'object',): string | Record<string, string> { return exportChartTokens(getOrgChartHost(this), format); }

  /** Walks through the given nodes one step at a time. */
  startTour(steps: WarOrgChartTourStep[]): void { startTour(getOrgChartHost(this), steps); }

  get tourPosition(): { index: number; total: number } | undefined { return tourPosition(getOrgChartHost(this)); }

  /** Moves the tour by one step; running past the last step ends it. */
  stepTour(direction: 1 | -1 = 1): void { stepTour(getOrgChartHost(this), direction); }

  endTour(): void { endTour(getOrgChartHost(this)); }

  /** Starts editing the name of a node in place. */
  startEdit(key: string): void { startEdit(getOrgChartHost(this), key); }

  private finishEdit(key: string, value: string | undefined): void { finishEdit(getOrgChartHost(this), key, value); }

  /** Marks the chain of command of a node. */
  highlightPath(key: string): void { highlightPath(getOrgChartHost(this), key); }

  /** Marks nodes that match, expanding the branches that hide them. */
  search(query: string): string[] { return search(getOrgChartHost(this), query); }

  private effectiveZoom(): number { return effectiveZoom(getOrgChartHost(this)); }

  private origin(): [number, number] { return origin(getOrgChartHost(this)); }

  zoomIn(): void { zoomIn(getOrgChartHost(this)); }

  zoomOut(): void { zoomOut(getOrgChartHost(this)); }

  /** Scales the chart to fit its box. */
  fit(): void { fit(getOrgChartHost(this)); }

  /** The records as a flat list, which every edit works on. */
  getRecords(): Record<string, unknown>[] { return getRecords(getOrgChartHost(this)); }

  private apply(records: unknown[], kind: string, detail: object): void { apply(getOrgChartHost(this), records, kind, detail); }

  add(record: Record<string, unknown>, parent?: string): string { return add(getOrgChartHost(this), record, parent); }

  edit(key: string, patch: Record<string, unknown>): void { edit(getOrgChartHost(this), key, patch); }

  /** Removes a node; its reports move up to its manager unless `subtree`. */
  removeNode(key: string, subtree = false): void { removeNode(getOrgChartHost(this), key, subtree); }

  /** Makes `parent` the manager of `key`; refuses a move into its own branch. */
  move(key: string, parent: string | undefined): boolean { return move(getOrgChartHost(this), key, parent); }

  get canUndo(): boolean { return canUndo(getOrgChartHost(this)); }

  get canRedo(): boolean { return canRedo(getOrgChartHost(this)); }

  undo(): void { undo(getOrgChartHost(this)); }

  redo(): void { redo(getOrgChartHost(this)); }

  /** Starts a what-if: edits can be committed or discarded together. */
  startScenario(): void { startScenario(getOrgChartHost(this)); }

  get inScenario(): boolean { return inScenario(getOrgChartHost(this)); }

  commit(): void { commit(getOrgChartHost(this)); }

  discard(): void { discard(getOrgChartHost(this)); }

  exportData(): string { return exportData(getOrgChartHost(this)); }

  importData(text: string): boolean { return importData(getOrgChartHost(this), text); }

  protected override activate(mark: WarChartMark, extend = false): void {
    getOrgChartHost(this).usage.selections++;
    super.activate(mark, extend);
  }

  private onPan(event: PointerEvent): void { onPan(getOrgChartHost(this), event); }

  private onDrag(event: PointerEvent, key: string): void { onDrag(getOrgChartHost(this), event, key); }

  private target_(event: PointerEvent): string | undefined { return target_(getOrgChartHost(this), event); }

  /** Pages a print of the whole chart needs; `fit` puts everything on one page. */
  getPrintPages(options: Parameters<typeof printPages>[1] = {},): WarOrgChartPage[] { return getPrintPages(getOrgChartHost(this), options); }

  /** The links of the configured `actions` for one person; actions whose field is empty are left out. */
  getActionLinks(key: string): { id: string; label: string; href: string }[] { return getActionLinks(getOrgChartHost(this), key); }

  /**
   * Runs one action. `war-action` is cancelable; unless it is cancelled the
   * host's link is opened. The library sends nothing anywhere itself.
   */
  runAction(key: string, id: string): boolean { return runAction(getOrgChartHost(this), key, id); }

  /** Rows of the table view, filtered and sorted; the chart and table share the same records. */
  getTableRows(options: { sort?: { field: string; dir: 'asc' | 'desc' }; filter?: string; } = {},): Record<string, unknown>[] { return getTableRows(getOrgChartHost(this), options); }

  private columnsOf(): string[] { return columnsOf(getOrgChartHost(this)); }

  /** Edits one cell of the table view; the chart redraws from the same records. */
  editCell(key: string, column: string, value: string): boolean { return editCell(getOrgChartHost(this), key, column, value); }

  /** Sorts the table view by a column; the same column again flips the direction. */
  sortTable(column: string): void { sortTable(getOrgChartHost(this), column); }
}
