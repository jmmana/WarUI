import type { WarMonthYearPickerFiscalConfig, WarMonthYearPickerTemplateResult, WarMonthYearPickerValue } from './month-year-picker-model.js';
import type { WarMonthYearPickerRangePoint, WarMonthYearPickerRangeValue } from './month-year-picker-range.js';
import type { WarMonthYearPickerMultiPeriodShortcut, WarMonthYearPickerMultiValueItem } from './month-year-picker-multi.js';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';
import type { GridCellItem } from './month-year-picker-types.js';

/** Private methods of WarMonthYearPicker. */
export interface MonthYearPickerHostMethods {
  _now(): Date;
  _fiscalConfig(): WarMonthYearPickerFiscalConfig;
  _activeValue(): WarMonthYearPickerValue | null;
  _emit<T>(name: string, detail: T, cancelable?: boolean): boolean;
  _triggerAvailabilityLoad(year: number): Promise<void>;
  _activeMultiList(): WarMonthYearPickerMultiValueItem[];
  _workingMultiList(): WarMonthYearPickerMultiValueItem[];
  _lockedKeys(): Set<string>;
  _isMultiItemLocked(item: WarMonthYearPickerMultiValueItem): boolean;
  _isMultiItemDateDisabled(item: WarMonthYearPickerMultiValueItem): boolean;
  _visibleMultiItems(): WarMonthYearPickerMultiValueItem[];
  _togglePeriodShortcut(shortcut: WarMonthYearPickerMultiPeriodShortcut): void;
  _handleMultiCellClick(item: WarMonthYearPickerMultiValueItem, event?: MouseEvent): void;
  _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void;
  _handleMultiGridKeyDown(event: KeyboardEvent): void;
  _activeRange(): WarMonthYearPickerRangeValue | null;
  _rangeBoundsPoints(): { minPoint: WarMonthYearPickerRangePoint | null; maxPoint: WarMonthYearPickerRangePoint | null; };
  _isRangePointDisabled(pt: WarMonthYearPickerRangePoint): boolean;
  _setHoverPoint(pt: WarMonthYearPickerRangePoint | null): void;
  _computePreviewRange(anchor: WarMonthYearPickerRangePoint, cursor: WarMonthYearPickerRangePoint): WarMonthYearPickerRangeValue | null;
  _handleRangeCellPick(rawPt: WarMonthYearPickerRangePoint): void;
  _handlePanelNav(panelIndex: number, delta: number): void;
  _handleRangeGridKeyDown(event: KeyboardEvent, panelIndex: number): void;
  _handleRangeInputCommit(field: 'start' | 'end'): void;
  _handleRangePointerDown(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerEnter(pt: WarMonthYearPickerRangePoint): void;
  _handleRangePointerUp(pt: WarMonthYearPickerRangePoint | null): void;
  _canNavigateToYear(year: number): boolean;
  _canNavigateToYearRange(startYear: number, endYear: number): boolean;
  _buildCells(): GridCellItem[];
  _gridColumns(): number;
  _renderNavIcon(custom: WarMonthYearPickerIconRenderFn | string | null, fallback: string): WarMonthYearPickerTemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
}
