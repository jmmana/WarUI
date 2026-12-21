import { DateTimeModel } from '@warlockcode/warui-core/datetime/model';
import { weekSystem } from '@warlockcode/warui-core/datetime/period';
import type { WarDateTimeHandler, WarDateTimeSubscribeOptions } from './api.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { keymapConflicts, resolveKeymap } from './keymap.js';
import { createCapabilities } from './range-more.js';
import type { PickerCapabilities } from './range-more.js';
import { getFirstDayOfWeekValid, handleResolvedFirstDay } from './date-time-picker-locale.js';

/** Executes getShortcuts for WarDateTimePicker. */
export function getShortcuts(host: DateTimePickerHost): { command: string; keys: readonly string[] }[] {
  return Object.entries(resolveKeymap(host.keyBindings))
    .filter(
      ([command]) =>
        host.modifierSelection ||
        !(command.startsWith('extend') || command === 'toggleDate'),
    )
    .map(([command, keys]) => ({ command, keys }));
}

/** Executes getKeyConflicts for WarDateTimePicker. */
export function getKeyConflicts(host: DateTimePickerHost): { chord: string; commands: string[] }[] {
  return keymapConflicts(host.keyBindings);
}

/** Executes api for WarDateTimePicker. */
export function handleApi(host: DateTimePickerHost, method: string): DateTimeModel {
  if (!host.model)
    throw new Error(
      `war-date-time-picker: ${method}() was called before the element was mounted. Wait for the element to connect and update first.`,
    );
  return host.model;
}

/** Executes subscribe for WarDateTimePicker. */
export function handleSubscribe(host: DateTimePickerHost, name: string, handler: WarDateTimeHandler, options?: WarDateTimeSubscribeOptions,): () => void {
  return host.hub.on(name, handler, options);
}

/** Executes unsubscribe for WarDateTimePicker. */
export function handleUnsubscribe(host: DateTimePickerHost, name: string, handler: WarDateTimeHandler): void {
  host.hub.off(name, handler);
}

/** Executes subscribeOnce for WarDateTimePicker. */
export function handleSubscribeOnce(host: DateTimePickerHost, name: string, handler: WarDateTimeHandler): () => void {
  return host.hub.once(name, handler);
}

/** Executes capabilities for WarDateTimePicker. */
export function handleCapabilities(): PickerCapabilities {
  return createCapabilities([
    'before-navigate',
    'stamp-events',
    'exclusive-end',
    'range',
    'time-zones',
  ]);
}

/** Executes system for WarDateTimePicker. */
export function handleSystem(host: DateTimePickerHost) {
  const custom: { weekStartsOn?: number; minimalDaysInFirstWeek?: number } =
    {};
  if (host.weekStartsOn !== undefined)
    custom.weekStartsOn = host.weekStartsOn;
  if (host.minimalDaysInFirstWeek !== undefined)
    custom.minimalDaysInFirstWeek = host.minimalDaysInFirstWeek;
  const first = handleResolvedFirstDay(host);
  if (first !== undefined) custom.weekStartsOn = first;
  const system = weekSystem(host.weekNumbering, custom);
  return getFirstDayOfWeekValid(host)
    ? { ...system, weekStartsOn: host.firstDayOfWeek as number }
    : system;
}
