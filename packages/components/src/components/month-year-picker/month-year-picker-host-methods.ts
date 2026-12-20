import type { WarMonthYearPickerFiscalConfig, WarMonthYearPickerTemplateResult, WarMonthYearPickerValue } from './month-year-picker-model.js';
import type { WarMonthYearPickerMultiApiOptions, WarMonthYearPickerMultiSource, WarMonthYearPickerMultiValueItem } from './month-year-picker-multi.js';
import type { WarMonthYearPickerIconRenderFn } from './month-year-picker-nav.js';
import type { GridCellItem } from './month-year-picker-types.js';

/** Private methods of WarMonthYearPicker. */
export interface MonthYearPickerHostMethods {
  _fiscalConfig(): WarMonthYearPickerFiscalConfig;
  _activeValue(): WarMonthYearPickerValue | null;
  _emit<T>(name: string, detail: T, cancelable?: boolean): boolean;
  _triggerAvailabilityLoad(year: number): Promise<void>;
  _commitMultiList(nextRaw: WarMonthYearPickerMultiValueItem[], source: WarMonthYearPickerMultiSource, options?: WarMonthYearPickerMultiApiOptions): boolean;
  _buildCells(): GridCellItem[];
  _renderNavIcon(custom: WarMonthYearPickerIconRenderFn | string | null, fallback: string): WarMonthYearPickerTemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
}
