/** What a server can render for good: the same on every visitor's machine. */
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarClock } from './war-clock.js';

/** True for a zone named by the page, not left to the device. */
export function isNamedZone(zone: string): boolean {
  return zone !== '' && zone !== 'local';
}

/**
 * True when the clock of `timeZone` reads alike everywhere: a fixed `value`,
 * that zone, an hour cycle and a language set here or in the global config. An
 * ancestor's `lang` does not count, since a server cannot see it.
 */
export function isSameEverywhere(host: WarClock, timeZone: string): boolean {
  return (
    host.value !== null &&
    host.value !== '' &&
    isNamedZone(timeZone) &&
    host.hourCycle !== undefined &&
    Boolean(WarUIConfig.get().locale || host.getAttribute('lang')?.trim())
  );
}
