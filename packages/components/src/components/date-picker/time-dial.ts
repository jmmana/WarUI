/** The clock face of `timePresentation="clock"`: the dial of war-date-time-picker. */
import type { TemplateResult } from 'lit';
import { TimePanelController } from '../date-time-picker/time-panel-render.js';
import type { TimePanelHost } from '../date-time-picker/time-panel-state.js';
import { timePanelStyles } from '../date-time-picker/time-panel-styles.js';
import type { ClockUnit } from '../date-time-picker/time-panel.js';
import { getValueDay, getValueSeconds, isTwelveHour } from './time-clock.js';
import { formatDigits } from './time-digits.js';
import { getHourCycle, getPeriodLabels } from './time-text.js';
import type { TimeFieldController } from './time-field-controller.js';

const UNITS = { hour: 3600, minute: 60, second: 1 };
const TEXTS: Record<string, string> = {
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  emptySegment: 'Empty',
  clockHourValue: 'ClockHour',
};

/** The chosen time with one of its parts replaced. */
function getWithPart(
  time: TimeFieldController,
  unit: ClockUnit,
  value: number,
): number {
  const seconds = getValueSeconds(time.current) ?? 0;
  const size = UNITS[unit];
  const old = Math.floor(seconds / size) % (unit === 'hour' ? 24 : 60);
  return seconds + (value - old) * size;
}

function isBlocked(
  time: TimeFieldController,
  unit: ClockUnit,
  value: number,
): boolean {
  const day = time.host.mode === 'datetime' ? getValueDay(time.current) : '';
  return unit === 'hour'
    ? time.slots.getFreeInHour(day, value) === undefined
    : !time.slots.isFree(day, getWithPart(time, unit, value));
}

/** Changing between hours and minutes is told as `war-view-change`. */
function handleEmit(
  time: TimeFieldController,
  name: string,
  detail: unknown,
): void {
  if (name !== 'clock-view-change') return;
  const { view } = detail as { view: ClockUnit };
  time.host['emit']('view-change', { view: `${view}s` });
}

function getParts(time: TimeFieldController) {
  const seconds = getValueSeconds(time.current);
  if (seconds === undefined) return undefined;
  return {
    hour: Math.floor(seconds / 3600),
    minute: Math.floor(seconds / 60) % 60,
    second: Math.floor(seconds % 60),
  };
}

function getOptions(time: TimeFieldController) {
  const { host } = time;
  return {
    typeaheadTimeout: host.typeAheadTimeout,
    pageSize: 5,
    wrapNavigation: true,
    clockAutoAdvance: host.clockAutoAdvance !== false,
    clockStep: undefined,
    clockAccessibleMode: 'slider' as const,
    commitOn: 'pointerup' as const,
    pointerCancel: false,
    dialHitRadius: 7,
    showSteppers: false,
    showColumnHeaders: false,
    columnLabels: undefined,
    showInputModeToggle: false,
    inputMode: 'clock' as const,
    clockAriaLabel: undefined,
    clockInnerRing: host.clockInnerRing !== false,
    clockInnerHours: '12-23' as const,
    clockDrag: true,
    dragSnap: 'step' as const,
    stepperRepeatDelay: 500,
    stepperRepeatRate: 100,
    stepperWrap: true,
    stepperCarry: false,
    spinAcceleration: true,
    innerRingPosition: 'inner' as const,
  };
}

/** What the dial reads from and writes to the picker. */
function getDialHost(time: TimeFieldController): TimePanelHost {
  const { host } = time;
  return {
    root: host.shadowRoot,
    hostElement: host,
    parts: () => getParts(time),
    hourCycle: () => (isTwelveHour(getHourCycle(host)) ? 'h12' : 'h23'),
    withSeconds: () => host.showSeconds,
    steps: () => ({
      hour: host.hourStep,
      minute: host.minuteStep,
      second: host.secondStep,
    }),
    locked: () => !host.isEditable,
    periods: () => getPeriodLabels(host),
    blocked: (unit, value) => isBlocked(time, unit, value),
    pick: (unit, value) => time.handleTimePick(getWithPart(time, unit, value)),
    pickParts: () => undefined,
    digits: (text) => formatDigits(host, text),
    t: (key, fallback, values) =>
      TEXTS[key] ? host.text(TEXTS[key], values) : fallback,
    emit: (name, detail) => handleEmit(time, name, detail),
    update: () => host.requestUpdate(),
    options: () => getOptions(time),
  };
}

/** Adds the dial's styles once and returns what draws it. */
export function createDial(time: TimeFieldController): () => TemplateResult {
  const root = time.host.shadowRoot!;
  const sheet = timePanelStyles.styleSheet;
  if (sheet) root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  const dial = new TimePanelController(getDialHost(time));
  return () => dial.clock();
}
