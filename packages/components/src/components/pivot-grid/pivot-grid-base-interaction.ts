import type { MenuState, WarPivotGridDrillState, WarPivotGridCellTarget, WarPivotGridRangeInfo, WarPivotGridRange, WarPivotGridMenuItem, WarPivotGridRecordQuery } from './pivot-interact.js';
import { handleWireInteraction, handleTargetOf, handlePayload, handlePointer, handleHover, getInteractionState, setInteractionState, syncInteractionState, renderInteractionOverlays } from './pivot-grid-interaction.js';
import { getPivotGridHost } from './pivot-grid-host.js';
import { handleFocusTip, handleShowTip, handleHideTip } from './pivot-grid-tooltips.js';
import { isSelected, handleSelectCell, getActiveCell, setActiveCell, handleClearSelection, handleSelectMember } from './pivot-grid-selection.js';
import { formatDescribeCoord, getCell, getCellByCoords, handleCellFrom, handleScrollToCell, handleFlashCell } from './pivot-grid-cell-lookup.js';
import { getSelectedRanges, setSelectedRanges, handleForEachSelectedCell, handlePaintSelection, handleSelectionMatrix, getSelectionAsTsv } from './pivot-grid-selection-range.js';
import type { WarPivotGridMemberAxis, WarPivotGridCell, WarPivotGridMember, WarPivotGridInteractionState } from './pivot-grid-state-types.js';
import { handleGridKey } from './pivot-grid-keyboard.js';
import { renderSummary } from './pivot-grid-render.js';
import { type TemplateResult, nothing } from 'lit';
import { measureCaption } from './pivot-grid-cell-rendering.js';
import { openContextMenu, closeContextMenu, handlePickMenuItem } from './pivot-grid-menus.js';
import { getCellRecordQuery, handleDrillAllowed, handleDrillThrough, loadDrill, closeDrillThrough, handleDrillColumns, handleDrillRows, formatExportDrillThroughCsv, handleDrillTitle, renderDrill } from './pivot-grid-drill-through.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import { measure } from './pivot-grid-column-resize.js';
import { handleMemberHandle, getMember, getMembers, getVisibleMembers, handleScrollToMember, handleEffectivePins, handlePinMember, handleUnpinMember, getPinnedMembers, focusMember, handleClearFocus, getFocusPath } from './pivot-grid-members.js';
import type { WarPivotGridCellRenderContext } from './pivot-grid-render-types.js';
import { PivotFilterModel } from './pivot-filter-model.js';
import { ChartBinding } from './pivot-chart.js';
import type { TableView } from './pivot-grid-table-view.js';
import type { RowItem } from './pivot-grid-row-columns.js';
import { evaluateRules } from './pivot-rules.js';
import { PivotGridVirtualBase } from './pivot-grid-base-virtual.js';

/** Holds the pointer, hover, selection and drill interaction behavior of the pivot grid. */
export abstract class PivotGridInteractionBase extends PivotGridVirtualBase {
  protected menu: MenuState | undefined;


  protected drill: WarPivotGridDrillState | undefined;


  protected drillAbort: AbortController | undefined;


  protected focusPath: readonly string[] = [];


  protected pins: (readonly string[])[] = [];


  protected hoverTarget: Element | null = null;


  protected lastHover = 0;


  protected interactionWired = false;


  protected flash: { r: number; c: number } | undefined;


  protected stateTimerI: ReturnType<typeof setTimeout> | undefined;


  protected stateSigI = '';


  protected wireInteraction(): void { handleWireInteraction(getPivotGridHost(this)); }


  /** Describes a drawn element as a cell target. */
  protected targetOf(el: Element | null): WarPivotGridCellTarget | undefined { return handleTargetOf(getPivotGridHost(this), el); }


  protected payload(t: WarPivotGridCellTarget, e: Event,): Record<string, unknown> { return handlePayload(getPivotGridHost(this), t, e); }


  protected onPointer(e: MouseEvent, kind: 'click' | 'dblclick' | 'contextmenu',): void { handlePointer(getPivotGridHost(this), e, kind); }


  protected onHover(e: PointerEvent): void { handleHover(getPivotGridHost(this), e); }


  protected onFocusTip(e: Event): void { handleFocusTip(getPivotGridHost(this), e); }


  protected showTip(target: WarPivotGridCellTarget, x: number, y: number): void { handleShowTip(getPivotGridHost(this), target, x, y); }


  protected hideTip(): void { handleHideTip(getPivotGridHost(this)); }


  protected isSelected(r: number, c: number): boolean { return isSelected(getPivotGridHost(this), r, c); }


  protected selectCell(r: number, c: number, extend: boolean, add: boolean,): void { handleSelectCell(getPivotGridHost(this), r, c, extend, add); }


  protected describeCoord(p: { r: number; c: number } | undefined,): WarPivotGridCellTarget | undefined { return formatDescribeCoord(getPivotGridHost(this), p); }


  /** The active cell; it keeps its logical place while its row is not drawn. */
  getActiveCell(): WarPivotGridCellTarget | undefined { return getActiveCell(getPivotGridHost(this)); }


  protected activeDesc: WarPivotGridCellTarget | undefined;


  setActiveCell(row: number, col: number): boolean { return setActiveCell(getPivotGridHost(this), row, col); }


  getSelectedRanges(): WarPivotGridRangeInfo[] { return getSelectedRanges(getPivotGridHost(this)); }


  setSelectedRanges(ranges: readonly WarPivotGridRange[]): void { setSelectedRanges(getPivotGridHost(this), ranges); }


  clearSelection(): void { handleClearSelection(getPivotGridHost(this)); }


  /** Visits each selected cell once, in row-major order. */
  forEachSelectedCell(fn: (cell: WarPivotGridCellTarget) => void): void { handleForEachSelectedCell(getPivotGridHost(this), fn); }


  /** Selects the data cells under a member header. */
  selectMember(axis: WarPivotGridMemberAxis, path: readonly string[], options: { additive?: boolean } = {},): void { handleSelectMember(getPivotGridHost(this), axis, path, options); }


  protected onGridKey(e: KeyboardEvent): void { handleGridKey(getPivotGridHost(this), e); }


  /** Paints selection state onto the drawn cells. */
  protected paintSelection(): void { handlePaintSelection(getPivotGridHost(this)); }


  protected renderSummary(): TemplateResult | typeof nothing { return renderSummary(getPivotGridHost(this)); }


  /** The selection as a text matrix: headers first, values in the chosen mode. */
  protected selectionMatrix(): string[][] { return handleSelectionMatrix(getPivotGridHost(this)); }


  protected measureCaption(vi: number): string { return measureCaption(getPivotGridHost(this), vi); }


  /** The selection as tab separated text. */
  getSelectionAsTsv(): string { return getSelectionAsTsv(getPivotGridHost(this)); }


  openContextMenu(target: WarPivotGridCellTarget, x = 0, y = 0): void { openContextMenu(getPivotGridHost(this), target, x, y); }


  closeContextMenu(): void { closeContextMenu(getPivotGridHost(this)); }


  protected pickMenuItem(item: WarPivotGridMenuItem): void { handlePickMenuItem(getPivotGridHost(this), item); }


  /** Serializable criteria of the records behind a cell, filters included. */
  getCellRecordQuery(target: WarPivotGridCellTarget): WarPivotGridRecordQuery { return getCellRecordQuery(getPivotGridHost(this), target); }


  protected drillAllowed(t: WarPivotGridCellTarget): boolean { return handleDrillAllowed(getPivotGridHost(this), t); }


  async drillThrough(target?: WarPivotGridCellTarget): Promise<void> { return handleDrillThrough(getPivotGridHost(this), target); }


  protected drillFocus = false;


  protected async loadDrill(st: WarPivotGridDrillState, abort: AbortController,): Promise<void> { return loadDrill(getPivotGridHost(this), st, abort); }


  closeDrillThrough(): void { closeDrillThrough(getPivotGridHost(this)); }


  protected drillColumns(st: WarPivotGridDrillState): { field: string; header: string; formatter?: (v: unknown, r: WarPivotGridRecord) => string; }[] { return handleDrillColumns(getPivotGridHost(this), st); }


  protected drillRows(st: WarPivotGridDrillState): WarPivotGridRecord[] { return handleDrillRows(getPivotGridHost(this), st); }


  /** CSV of the visible columns and the filtered rows of the open detail grid. */
  exportDrillThroughCsv(): string { return formatExportDrillThroughCsv(getPivotGridHost(this)); }


  protected drillTitle(st: WarPivotGridDrillState): string { return handleDrillTitle(getPivotGridHost(this), st); }


  protected renderDrill(): TemplateResult | typeof nothing { return renderDrill(getPivotGridHost(this)); }


  getCell(rowPath: readonly string[], colPath: readonly string[], options: { aggregateCollapsed?: boolean; measure?: string } = {},): WarPivotGridCell | null { return getCell(getPivotGridHost(this), rowPath, colPath, options); }


  getCellByCoords(row: number, col: number): WarPivotGridCell | null { return getCellByCoords(getPivotGridHost(this), row, col); }


  protected cellFrom(t: WarPivotGridCellTarget): WarPivotGridCell { return handleCellFrom(getPivotGridHost(this), t); }


  scrollToCell(row: number, col: number): void { handleScrollToCell(getPivotGridHost(this), row, col); }


  /** Marks a cell for a moment; reduced motion gets a static outline from the styles. */
  flashCell(row: number, col: number): void { handleFlashCell(getPivotGridHost(this), row, col); }


  protected memberHandle(axis: WarPivotGridMemberAxis, path: readonly string[],): WarPivotGridMember | null { return handleMemberHandle(getPivotGridHost(this), axis, path); }


  /** A member by path, or by its unique key. */
  getMember(pathOrKey: readonly string[] | string, axis?: WarPivotGridMemberAxis,): WarPivotGridMember | null { return getMember(getPivotGridHost(this), pathOrKey, axis); }


  getMembers(axis: WarPivotGridMemberAxis): WarPivotGridMember[] { return getMembers(getPivotGridHost(this), axis); }


  /** Members currently drawn, in display order; pinned ones are flagged. */
  getVisibleMembers(axis: WarPivotGridMemberAxis = 'rows',): (WarPivotGridMember & { pinnedPosition?: boolean })[] { return getVisibleMembers(getPivotGridHost(this), axis); }


  scrollToMember(path: readonly string[], axis: WarPivotGridMemberAxis = 'rows',): void { handleScrollToMember(getPivotGridHost(this), path, axis); }


  protected effectivePins(): (readonly string[])[] { return handleEffectivePins(getPivotGridHost(this)); }


  protected pinsTouched = false;


  pinMember(path: readonly string[]): void { handlePinMember(getPivotGridHost(this), path); }


  unpinMember(path: readonly string[]): void { handleUnpinMember(getPivotGridHost(this), path); }


  getPinnedMembers(): (readonly string[])[] { return getPinnedMembers(getPivotGridHost(this)); }


  focusMember(path: readonly string[]): void { focusMember(getPivotGridHost(this), path); }


  clearFocus(): void { handleClearFocus(getPivotGridHost(this)); }


  getFocusPath(): readonly string[] { return getFocusPath(getPivotGridHost(this)); }


  getInteractionState(): WarPivotGridInteractionState { return getInteractionState(getPivotGridHost(this)); }


  /** Restores members; those that no longer exist are reported, not applied. */
  setInteractionState(state: unknown): { ok: boolean; ignored: (readonly string[])[]; } { return setInteractionState(getPivotGridHost(this), state); }


  protected syncInteractionState(): void { syncInteractionState(getPivotGridHost(this)); }


  protected renderInteractionOverlays(): TemplateResult { return renderInteractionOverlays(getPivotGridHost(this)); }
}
