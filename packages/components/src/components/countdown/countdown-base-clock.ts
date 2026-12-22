import type { WarCountdownDirection } from './countdown-types.js';
import { enumOr } from '../../base/variants.js';
import { DIRECTIONS } from './countdown-constants.js';
import { DEFAULT_INTERVAL } from './countdown-base-target-properties.js';
import { parseSpan, parseTarget, REPEAT_RULES, nextOccurrence, safeZone } from './countdown-time.js';
import { parseFraction } from './countdown-display.js';
import { devWarn } from '../../base/dev-warn.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseState } from './countdown-base-state.js';

/** Direction, interval, clock reading and anchor of the countdown. */
export abstract class CountdownBaseClock extends CountdownBaseState {
  /** Way, run by the default mount. @exception default-path */
  private way(): WarCountdownDirection {
    const host = getCountdownHost(this);
    return enumOr(host.countDirection, DIRECTIONS, 'down');
  }

  private intervalMs(): number {
    const host = getCountdownHost(this);
    const value = parseSpan(host.interval);
    const base =
      value !== undefined && value >= 10
        ? Math.min(value, 3_600_000)
        : DEFAULT_INTERVAL;
    const cap = [base, 100, 50, 33][parseFraction(host.fraction)] ?? base;
    return Math.min(base, cap);
  }

  /** Real or injected clock; a number or Date means the host drives time. @exception default-path */
  private rawClock(): number {
    const host = getCountdownHost(this);
    const clock = host.now;
    let value: number | undefined;
    if (typeof clock === 'function') value = clock();
    else if (clock instanceof Date) value = clock.getTime();
    else if (typeof clock === 'number') value = clock;
    return typeof value === 'number' && Number.isFinite(value)
      ? value
      : Date.now();
  }

  private manualClock(): boolean {
    const host = getCountdownHost(this);
    return typeof host.now === 'number' || host.now instanceof Date;
  }

  /** Clock now, run by the default mount. @exception default-path */
  private clockNow(): number {
    const host = getCountdownHost(this);
    return (
      this.rawClock() + host.serverOffset + (parseSpan(host.offset, true) ?? 0)
    );
  }

  private captureServerOffset(): void {
    const host = getCountdownHost(this);
    const server = parseTarget(host.serverTime);
    host.serverOffset = server === undefined ? 0 : server - this.rawClock();
    if (host.serverTime !== undefined && server === undefined)
      devWarn('war-countdown', 'server-time is not a valid date or timestamp.');
  }

  /** Uses start, run by the default mount. @exception default-path */
  private usesStart(): boolean {
    const host = getCountdownHost(this);
    const hasTarget = host.targets?.length || host.target !== undefined;
    return this.way() === 'up'
      ? !hasTarget
      : host.duration !== undefined && !hasTarget;
  }

  private needsStart(): boolean {
    const host = getCountdownHost(this);
    return this.usesStart() && host.startedAt === undefined;
  }

  private begin(): void {
    const host = getCountdownHost(this);
    host.startedAt = this.clockNow();
    host.shift = 0;
    host.pausedAt = undefined;
    host.lastSeconds = undefined;
    this.emit('start', { at: Date.now() });
  }

  private clearRun(): void {
    const host = getCountdownHost(this);
    host.startedAt = undefined;
    host.shift = 0;
    host.pausedAt = undefined;
    host.lastSeconds = undefined;
    host.activeIndex = -1;
    host.peakMs = 0;
    host.fired.clear();
  }

  /** The instant the schedule is anchored to, before pauses and `add()`. @exception default-path */
  private anchor(now: number): number | undefined {
    const host = getCountdownHost(this);
    const zone = host.timeZone;
    const at = now - host.shift;
    if (host.targets?.length) {
      const instants = host.targets
        .map((value, index) => ({ index, instant: parseTarget(value, zone) }))
        .filter(
          (e): e is { index: number; instant: number } =>
            e.instant !== undefined,
        )
        .sort((a, b) => a.instant - b.instant);
      const direction = this.way();
      const next =
        direction === 'up'
          ? [...instants].reverse().find((e) => e.instant <= at)
          : instants.find((e) => e.instant > at);
      const picked = next ?? (direction === 'up' ? undefined : instants.at(-1));
      if (picked?.index !== host.activeIndex) {
        host.activeIndex = picked?.index ?? -1;
        host.pendingTargetEvent = true;
      }
      return picked?.instant;
    }
    if (host.target !== undefined) {
      const instant = parseTarget(host.target, zone);
      if (instant === undefined) {
        devWarn('war-countdown', 'target is not a valid date or timestamp.');
        return undefined;
      }
      const rule = enumOr(host.repeat, REPEAT_RULES, undefined);
      if (rule && this.way() === 'down')
        return nextOccurrence(instant, rule, at, safeZone(zone));
      return instant;
    }
    if (host.startedAt === undefined) return undefined;
    const span = parseSpan(host.duration);
    return this.way() === 'up'
      ? host.startedAt
      : span === undefined
        ? undefined
        : host.startedAt + span;
  }
}
