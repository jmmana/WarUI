import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { timeProblem } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { parseDurationMinutes } from './date-time-picker-text-parsing.js';
import type { PropertyValues } from 'lit';
import { clockText } from './time-rules.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes linkedStart for WarDateTimePicker. */
export function handleLinkedStart(host: DateTimePickerHost): WarDateTimePicker | undefined {
  const ref = host.linkedTo;
  if (!ref) return undefined;
  if (typeof ref !== 'string') return ref as WarDateTimePicker;
  const root = host.getRootNode() as Document | ShadowRoot;
  return (root.getElementById?.(ref) ?? undefined) as
    WarDateTimePicker | undefined;
}

/** Executes linkedWindow for WarDateTimePicker. */
export function handleLinkedWindow(host: DateTimePickerHost): { min: string; max: string | undefined; start: number } | undefined {
  const start = handleLinkedStart(host)?.getTimeMinutes();
  if (start === undefined) return undefined;
  const min = start + (parseDurationMinutes(host.minDuration) ?? 0);
  const span = parseDurationMinutes(host.maxDuration);
  const overnight = !!host.allowOvernight;
  const clip = (m: number): number =>
    overnight ? m : Math.min(1439, Math.max(0, m));
  return {
    start,
    min: clockText(clip(min)),
    max: span === undefined ? undefined : clockText(clip(start + span)),
  };
}

/** Executes syncLinked for WarDateTimePicker. */
export function syncLinked(host: DateTimePickerHost, changed: PropertyValues<WarDateTimePicker>): void {
  const source = handleLinkedStart(host);
  if (source === host.linkedSource && !changed.has('linkedTo')) return;
  host.linkedSource?.removeEventListener(
    'war-value-change',
    host.onLinkedChange,
  );
  host.removeEventListener('war-value-change', host.onSelfChange);
  host.linkedSource = source;
  if (!source) return;
  source.addEventListener('war-value-change', host.onLinkedChange);
  host.addEventListener('war-value-change', host.onSelfChange);
  host.onSelfChange();
}

/** Handles onLinkedChange callback for WarDateTimePicker. */
export function handleLinkedChange(host: DateTimePickerHost): void {
  const start = handleLinkedStart(host)?.getTimeMinutes();
  const end = host.getTimeMinutes();
  const window = handleLinkedWindow(host);
  if (
    host.autoAdjustEnd &&
    window &&
    start !== undefined &&
    end !== undefined
  ) {
    const wall = handleSelectedWall(host);
    if (wall !== undefined && timeProblem(wall, host.getConstraints())) {
      const span =
        host.lastDuration ?? parseDurationMinutes(host.minDuration) ?? 0;
      const target = start + span;
      const day = startOfDay(wall);
      const next = day + (((target % 1440) + 1440) % 1440) * 60_000;
      host.applyWall(next, 'api');
      syncRefresh(host);
    }
  } else if (start !== undefined && end !== undefined)
    host.lastDuration = (((end - start) % 1440) + 1440) % 1440;
  host.requestUpdate();
}

/** Handles onSelfChange callback for WarDateTimePicker. */
export function handleSelfChange(host: DateTimePickerHost): void {
  const start = handleLinkedStart(host)?.getTimeMinutes();
  const end = host.getTimeMinutes();
  if (start !== undefined && end !== undefined)
    host.lastDuration = (((end - start) % 1440) + 1440) % 1440;
}
