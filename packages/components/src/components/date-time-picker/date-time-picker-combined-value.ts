import { setLive } from './announcement.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { parseCombined, serializeCombined } from './range-compare.js';
import type { WarDateTimePickerCompareMode, WarDateTimePickerNamedRange } from './range-compare.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

/** Executes getCombinedValue for WarDateTimePicker. */
export function getCombinedValue(host: DateTimePickerHost): { primary: WarDateTimePickerRange | undefined; comparison: { start: string; end: string } | undefined; mode: WarDateTimePickerCompareMode | undefined; ranges: WarDateTimePickerNamedRange[]; } {
  return {
    primary: host.rangeValue ? { ...host.rangeValue } : undefined,
    comparison: host.getComparisonRange(),
    mode: host.compareEnabled
      ? (host.compareMode ?? 'previous-period')
      : undefined,
    ranges: (host.ranges ?? []).map((r) => ({ ...r })),
  };
}

/** Executes serializeCombined for WarDateTimePicker. */
export function formatSerializeCombined(host: DateTimePickerHost): string {
  return serializeCombined(host.getCombinedValue());
}

/** Executes parseCombinedValue for WarDateTimePicker. */
export function parseCombinedValue(host: DateTimePickerHost, text: string): boolean {
  const v = parseCombined(text) as
    ReturnType<WarDateTimePicker['getCombinedValue']> | undefined;
  if (!v || typeof v !== 'object') return false;
  if (v.primary) host.rangeValue = { ...v.primary };
  host.compareEnabled = !!v.mode;
  if (v.mode) {
    host.compareMode = v.mode;
    if (v.mode === 'custom' && v.comparison) host.compareValue = v.comparison;
  }
  host.ranges = v.ranges ?? [];
  emitCombined(host, 'api');
  return true;
}

/** Executes beginCombined for WarDateTimePicker. */
export function handleBeginCombined(host: DateTimePickerHost): void {
  if (host.combinedApply && !host.combinedSnapshot)
    host.combinedSnapshot = host.serializeCombined();
}

/** Executes emitCombined for WarDateTimePicker. */
export function emitCombined(host: DateTimePickerHost, reason: string): void {
  const value = host.getCombinedValue();
  host.emit('combined-change', { reason, value });
  if (host.rangeAnnouncements)
    setLive(host, 'comparison', host.getComparisonSummary() ?? reason);
  if (host.sharedKey && reason !== 'shared')
    globalThis.dispatchEvent?.(
      new CustomEvent('war-range-shared', {
        detail: {
          key: host.sharedKey,
          from: host,
          text: host.serializeCombined(),
        },
      }),
    );
  host.requestUpdate();
}

/** Handles onShared callback for WarDateTimePicker. */
export function handleShared(host: DateTimePickerHost, event: Event): void {
  const d = (
    event as CustomEvent<{ key: string; from: unknown; text: string }>
  ).detail;
  if (d.key !== host.sharedKey || d.from === host) return;
  const v = parseCombined(d.text) as ReturnType<
    WarDateTimePicker['getCombinedValue']
  >;
  if (!v) return;
  if (v.primary) host.rangeValue = { ...v.primary };
  host.compareEnabled = !!v.mode;
  if (v.mode) host.compareMode = v.mode;
  host.ranges = v.ranges ?? [];
  emitCombined(host, 'shared');
}

/** Executes applyCombined for WarDateTimePicker. */
export function applyCombined(host: DateTimePickerHost): void {
  host.combinedSnapshot = undefined;
  emitCombined(host, 'apply');
}

/** Executes cancelCombined for WarDateTimePicker. */
export function handleCancelCombined(host: DateTimePickerHost): void {
  if (host.combinedSnapshot) host.parseCombinedValue(host.combinedSnapshot);
  host.combinedSnapshot = undefined;
  emitCombined(host, 'cancel');
}
