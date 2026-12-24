import { dayPeriods } from '@warlockcode/warui-core/datetime/format';
import { getShownHourCycle } from './date-time-picker-time-entry.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { adoptPartStyles, pickerParts, type WarDateTimePickerTimePanel } from './plugins.js';
import type { TimeParts } from './time-panel.js';
import { getStepMinutes, handleTimeBlocked } from './date-time-picker-time-limits.js';
import { getFormatLocale, handleMeridiemLabelsValid } from './date-time-picker-locale.js';
import { getPanelOptions, getWallTimeParts } from './date-time-picker-panel-options.js';

/** Executes timePanel for WarDateTimePicker. */
export function handleTimePanel(host: DateTimePickerHost): WarDateTimePickerTimePanel | undefined {
  if (!host.timePanelPart && pickerParts.timePanel) {
    host.timePanelPart = pickerParts.timePanel(handlePanelHost(host) as never);
    if (host.clockView) host.timePanelPart.setUnit(host.clockView);
  }
  if (host.timePanelPart && host.renderRoot instanceof ShadowRoot)
    adoptPartStyles(host.renderRoot, pickerParts.timePanelStyles);
  return host.timePanelPart;
}

/** Executes panelHost for WarDateTimePicker. */
export function handlePanelHost(host: DateTimePickerHost) {
  return {
    get root() {
      return null;
    },
    hostElement: host as HTMLElement,
    parts: () => getWallTimeParts(host),
    hourCycle: () => getShownHourCycle(host),
    withSeconds: () => host.withSeconds,
    steps: () => ({
      hour: Math.max(1, host.hourStep),
      minute: Math.max(1, getStepMinutes(host) ?? 1),
      second: Math.max(1, host.secondStep),
    }),
    locked: () => host.locked,
    periods: () =>
      dayPeriods(
        getFormatLocale(host),
        handleMeridiemLabelsValid(host)
          ? (host.dayPeriodLabels ?? host.meridiemLabels)
          : undefined,
      ),
    blocked: (unit: 'hour' | 'minute' | 'second', value: number) =>
      handleTimeBlocked(host, unit, value),
    pick: (part: 'hour' | 'minute' | 'second', value: number) => {
      host.pickTime(part, value);
    },
    pickParts: (parts: TimeParts) => {
      host.pickTime('hour', parts.hour, parts);
    },
    digits: (text: string) => host.getDigits(text),
    t: (key: string, fallback: string, values?: Record<string, string>) =>
      host.getUi(key, fallback, values),
    emit: (name: string, detail: unknown) => {
      if (name === 'input-mode-change')
        host.clockInputMode = (
          detail as { inputMode: 'clock' | 'text' }
        ).inputMode;
      host.emit(name, detail);
    },
    update: () => {
      host.requestUpdate();
    },
    options: () => getPanelOptions(host),
  };
}
