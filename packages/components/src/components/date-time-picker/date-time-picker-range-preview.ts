import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';

/** Executes previewLengthText for WarDateTimePicker. */
export function handlePreviewLengthText(host: DateTimePickerHost, iso: string): string {
  const start = host.rangeValue?.start;
  if (getSelectionMode(host) !== 'range' || !start || host.rangeValue?.end) return '';
  const days = Math.abs(Date.parse(iso) - Date.parse(start)) / 86400000;
  return (host.previewDescriptionTemplate ?? '').replace('{n}', String(days));
}

/** Executes previewRange for WarDateTimePicker. */
export function handlePreviewRange(host: DateTimePickerHost, view: ViewName, wall: number): void {
  const range = host.rangeValue;
  if (view !== 'day' || getSelectionMode(host) !== 'range') return;
  if (!range?.start || range.end) return;
  host.hoverWall = wall;
  host.requestUpdate();
}
