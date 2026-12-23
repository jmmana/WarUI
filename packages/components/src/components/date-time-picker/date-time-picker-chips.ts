import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { instantToWall, resolveZone, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS } from './day-rules.js';
import { cleanDays } from './multi-selection.js';
import { snapWall } from './time-view.js';
import { handleWriteDates } from './date-time-picker-day-selection.js';
import { handleNowWall } from './date-time-picker-formatting.js';
import { getStepMinutes } from './date-time-picker-time-limits.js';
import { handleSlotBlocked } from './date-time-picker-time-slots.js';
import { syncRefresh } from './date-time-picker-form-state.js';

/** Executes removeChip for WarDateTimePicker. */
export function handleRemoveChip(host: DateTimePickerHost, day: string): void {
  if (host.locked) return;
  const current = cleanDays(host.selectedDates);
  if (current.length <= (host.minSelections ?? 0)) return;
  const checked = host.handleVetted(
    current.filter((d) => d !== day),
    'pointer',
    'multiple',
  );
  if (checked)
    handleWriteDates(host, cleanDays(checked.value as string[]), 'pointer');
}

/** Executes nowTarget for WarDateTimePicker. */
export function handleNowTarget(host: DateTimePickerHost): number | undefined {
  const instant = host.now?.() ?? Date.now();
  let wall = host.nowTimeZone
    ? instantToWall(instant, resolveZone(host.nowTimeZone))
    : handleNowWall(host);
  if (host.nowRounding === 'step')
    wall = snapWall(
      wall,
      {
        minute: getStepMinutes(host) ?? 1,
        second: host.withSeconds ? host.secondStep : undefined,
      },
      host.stepRounding,
    );
  const blocked = (w: number): boolean => {
    const t = wallParts(w);
    return handleSlotBlocked(host, t.hour, t.minute);
  };
  if (!blocked(wall)) return wall;
  if (host.nowFallback !== 'nearest') return undefined;
  const size = Math.max(1, getStepMinutes(host) ?? 1) * 60_000;
  const day = startOfDay(wall);
  for (let i = 1; i <= (24 * 60 * 60_000) / size; i++)
    for (const dir of [-1, 1]) {
      const w = wall + dir * i * size;
      if (w >= day && w < day + DAY_MS && !blocked(w)) return w;
    }
  return undefined;
}

/** Executes chooseNow for WarDateTimePicker. */
export function handleChooseNow(host: DateTimePickerHost): void {
  if (host.locked) return;
  const wall = handleNowTarget(host);
  if (wall === undefined) return;
  host.emit('now', { wall });
  if (host.commitMode === 'confirm') {
    host.draft = wall;
    return;
  }
  host.applyWall(wall, 'selection');
  host.editing = undefined;
  syncRefresh(host);
}
