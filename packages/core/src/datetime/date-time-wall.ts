import { instantToWall, wallToInstant, type WallParts, wallParts, partsToWall } from './zone.js';
import type { DateTimeChangeSource } from './model-types.js';
import { TIME } from './model-defaults.js';
import { getConfigValue, emitWarning, resolveModelZone } from './date-time-config.js';
import { truncateWall } from './date-time-value-codec.js';
import { applyInput, applyInvalidInput } from './date-time-commit.js';
import type { DateTimeModelHost } from './date-time-model-host.js';

export function getNowMs(host: DateTimeModelHost): number {
    return host.cfg.now?.() ?? Date.now();
  }

/** Wall-clock milliseconds of an internal value (the picker's own zone). */
export function convertToWall(host: DateTimeModelHost, ms: number): number {
    return wallOf(host, ms);
  }

/** Internal value of wall-clock milliseconds (applies the DST and overlap policies). */
export function convertToInstant(host: DateTimeModelHost, wall: number): number {
    return instantOf(host, wall);
  }

export function wallOf(host: DateTimeModelHost, ms: number): number {
    return host.plain ? ms : instantToWall(ms, resolveModelZone(host));
  }

export function instantOf(host: DateTimeModelHost, wall: number): number {
    return host.plain
      ? wall
      : wallToInstant(wall, resolveModelZone(host), getConfigValue(host, 'overlap'));
  }

export function defaultTimeParts(host: DateTimeModelHost): Pick<WallParts, 'hour' | 'minute' | 'second'> {
    const text = host.cfg.defaultTime;
    if (text === undefined) return { hour: 0, minute: 0, second: 0 };
    const m = TIME.exec(text);
    const ok =
      m && Number(m[1]) < 24 && Number(m[2]) < 60 && Number(m[3] ?? 0) < 60;
    if (!ok) {
      emitWarning(host, 'default-time', `Invalid defaultTime "${text}": using 00:00.`);
      return { hour: 0, minute: 0, second: 0 };
    }
    return {
      hour: Number(m[1]),
      minute: Number(m[2]),
      second: Number(m[3] ?? 0),
    };
  }

/**
   * A date picked in the UI. The time comes from the current value when
   * `preserveTimeOnDateChange` is on, otherwise from `defaultTime`.
   */
export function selectDateParts(host: DateTimeModelHost, date: Pick<WallParts, 'year' | 'month' | 'day'>, source: DateTimeChangeSource = 'selection'): boolean {
    const current = host.displayMs;
    const time =
      current !== null && getConfigValue(host, 'preserveTimeOnDateChange')
        ? (({ hour, minute, second, millisecond }) => ({
            hour,
            minute,
            second,
            millisecond,
          }))(wallParts(wallOf(host, current)))
        : { ...defaultTimeParts(host), millisecond: 0 };
    const wall = partsToWall({ ...date, ...time });
    if (wall === undefined) {
      applyInvalidInput(host, `${date.year}-${date.month}-${date.day}`,
        'impossible-date',
      );
      return false;
    }
    return applyInput(host, instantOf(host, truncateWall(host, wall)), { source });
  }

/** Completes a partial entry. Missing parts come from the current value, else `referenceDate`. */
export function completeDateParts(host: DateTimeModelHost, partial: Partial<WallParts>): number | undefined {
    const base = host.displayMs ?? host.cfg.referenceDate;
    const reference =
      base === undefined
        ? getNowMs(host)
        : typeof base === 'number'
          ? base
          : base.getTime();
    const from = wallParts(
      host.displayMs !== null
        ? wallOf(host, reference)
        : instantToWall(reference, resolveModelZone(host)),
    );
    const wall = partsToWall({ ...from, ...partial });
    return wall === undefined ? undefined : instantOf(host, wall);
  }
