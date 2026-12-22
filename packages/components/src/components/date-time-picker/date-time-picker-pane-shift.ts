import type { DateTimePickerHost } from './date-time-picker-host.js';
import { clampPanes, shiftPanesOnSelect } from './range-more.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { getPanelCount, handleFirstMonth } from './date-time-picker-month-panels.js';

/** Executes shiftPanesForPick for WarDateTimePicker. */
export function handleShiftPanesForPick(host: DateTimePickerHost, wall: number, current: WarDateTimePickerRange,): void {
  if (
    host.shiftOnSelect !== 'start-to-first-pane' ||
    host.view !== 'day' ||
    getPanelCount(host) < 2 ||
    (current.start && !current.end)
  )
    return;
  const left = wallParts(handleFirstMonth(host));
  const clicked = wallParts(wall);
  const offset = (clicked.year - left.year) * 12 + clicked.month - left.month;
  const panes = shiftPanesOnSelect(
    { left: 0, right: 1 },
    offset >= 1 ? 'right' : 'left',
    'start-to-first-pane',
  );
  const next = clampPanes(panes, 'right', false);
  if (next.left === 0) return;
  host.leftMonth = Date.UTC(clicked.year, clicked.month - 1, 1);
}
