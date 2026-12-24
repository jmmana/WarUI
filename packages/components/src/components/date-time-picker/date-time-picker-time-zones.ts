import { setLive } from './announcement.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import type { OffsetLabelFormat, ZoneMessageKey } from './zones.js';
import { handleConfig } from './date-time-picker-model.js';

export type WarDateTimePickerOffsetLabelFormat = OffsetLabelFormat;

export type WarDateTimePickerZoneMessageKey = ZoneMessageKey;

/** Computes resolvedDisplayTimeZone for WarDateTimePicker. */
export function getResolvedDisplayTimeZone(host: DateTimePickerHost): string {
  return host.zones?.displayZone() ?? host.timeZone ?? 'UTC';
}

/** Computes preservedOffset for WarDateTimePicker. */
export function getPreservedOffset(host: DateTimePickerHost): number | null {
  return host.zones?.preservedOffset ?? null;
}

/** Executes pickWallTime for WarDateTimePicker. */
export function handlePickWallTime(host: DateTimePickerHost, wall: number): void {
  host.zones?.pickWall(wall);
}

/** Executes chooseOverlap for WarDateTimePicker. */
export function handleChooseOverlap(host: DateTimePickerHost, which: 'earlier' | 'later'): void {
  host.zones?.choose(which);
}

/** Executes setZoneInstant for WarDateTimePicker. */
export function setZoneInstant(host: DateTimePickerHost, instant: number, overlap?: 'earlier' | 'later'): void {
  const current = host.value ?? host.model?.getValue();
  const express =
    host.feature<typeof import('./features/zones.js')>('zones')
      ?.expressInstant;
  const raw =
    host.valueType === 'iso' || typeof current === 'string'
      ? express
        ? express(instant, { mode: 'utc' })
        : new Date(instant).toISOString()
      : host.valueType === 'epoch' || typeof current === 'number'
        ? instant
        : new Date(instant);
  if (host.value === undefined && host.model) {
    if (overlap) host.model.update({ overlap });
    host.model.setValue(raw);
    if (overlap) host.model.update({ overlap: host.overlap ?? 'earlier' });
    host.requestUpdate();
    return;
  }
  host.value = raw;
}

/** Executes announceZone for WarDateTimePicker. */
export function handleAnnounceZone(host: DateTimePickerHost, text: string): void {
  setLive(host, 'zone', text);
  host.emit('announce', { message: text });
}

/** Executes zoneInstant for WarDateTimePicker. */
export function handleZoneInstant(host: DateTimePickerHost): number | null {
  return host.model?.ms ?? null;
}

/** Computes zones for WarDateTimePicker. */
export function getZones(host: DateTimePickerHost) {
  return host.feature<typeof import('./features/zones.js')>(
    'zones',
  )?.controllerFor(host as unknown as WarDateTimePicker);
}

/** Executes syncZoneConfig for WarDateTimePicker. */
export function syncZoneConfig(host: DateTimePickerHost): void {
  host.model?.update(handleConfig(host));
}
