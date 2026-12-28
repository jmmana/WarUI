import type { TimeParts } from './time-panel.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';

/** Reads the hour, minute and second of the draft or selected value. */
export function getWallTimeParts(host: DateTimePickerHost): TimeParts | undefined {
  const sel = host.draft ?? handleSelectedWall(host);
  if (sel === undefined) return undefined;
  const t = wallParts(sel);
  return { hour: t.hour, minute: t.minute, second: t.second };
}

/** Builds the options object read by the clock and time panel. */
export function getPanelOptions(host: DateTimePickerHost) {
  return {
    typeaheadTimeout: host.typeaheadTimeout,
    pageSize: host.pageSize,
    wrapNavigation: host.wrapNavigation,
    clockAutoAdvance: host.autoSwitchView ?? host.clockAutoAdvance,
    clockStep: host.clockStep,
    clockAccessibleMode: host.clockAccessibleMode ?? 'spinbutton',
    commitOn: host.pointerCommit ?? 'pointerup',
    pointerCancel: host.pointerCancel !== false,
    dialHitRadius: host.dialHitRadius ?? 7,
    showSteppers: !!host.showSteppers,
    showColumnHeaders: !!host.showColumnHeaders,
    columnLabels: host.columnLabels,
    showInputModeToggle: !!host.showInputModeToggle,
    inputMode: host.clockInputMode ?? 'clock',
    clockAriaLabel: host.clockAriaLabel,
    clockInnerRing: host.clockInnerRing || host.innerRingPosition !== undefined,
    clockInnerHours: host.clockInnerHours,
    clockDrag: host.clockDrag,
    dragSnap: host.dragSnap,
    stepperRepeatDelay: host.stepperRepeatDelay,
    stepperRepeatRate: host.stepperRepeatRate,
    stepperWrap: host.wrapAround ?? host.stepperWrap,
    spinAcceleration: host.spinAcceleration,
    innerRingPosition: host.innerRingPosition ?? ('inner' as const),
    stepperCarry: host.stepperCarry,
  };
}
