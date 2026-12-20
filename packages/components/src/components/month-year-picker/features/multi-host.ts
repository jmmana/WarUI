/** MonthYearPicker multi-selection: internal host contract used by the multi renderers. */
import type {
  WarMonthYearPickerMultiPeriodShortcut,
  WarMonthYearPickerMultiValueItem,
} from '../month-year-picker-multi.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';

export interface MultiHost {
  _pageStartYear: number;
  _multiActivePresetId: string | null;
  _multiFocusedIdx: number;
  _liveAnnouncement: string;
  _activeMultiList(): WarMonthYearPickerMultiValueItem[];
  _workingMultiList(): WarMonthYearPickerMultiValueItem[];
  _visibleMultiItems(): WarMonthYearPickerMultiValueItem[];
  _lockedKeys(): Set<string>;
  _gridColumns(): number;
  _isMultiItemLocked(item: WarMonthYearPickerMultiValueItem): boolean;
  _isMultiItemDateDisabled(item: WarMonthYearPickerMultiValueItem): boolean;
  _handleChipDismiss(item: WarMonthYearPickerMultiValueItem): void;
  _handleMultiGridKeyDown(event: KeyboardEvent): void;
  _handleMultiCellClick(
    item: WarMonthYearPickerMultiValueItem,
    event: MouseEvent,
  ): void;
  _togglePeriodShortcut(sc: WarMonthYearPickerMultiPeriodShortcut): void;
  _emit(name: string, detail?: unknown): void;
}

/** Cast the picker to its internal multi host contract. */
export const internal = (host: WarMonthYearPicker) =>
  host as unknown as MultiHost;
