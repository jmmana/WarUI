import type { WarCountdown } from './war-countdown.js';
import type { WarCountdownState, WarCountdownDirection, WarCountdownTargetDetail, WarCountdownStateDetail, WarCountdownTickDetail } from './countdown-types.js';
import { parseSpan, workingMs, safeZone, splitTime } from './countdown-time.js';
import { mergeBurst } from './countdown-a11y.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseClock } from './countdown-base-clock.js';

/** Evaluating, settling and the phase machine of the countdown. */
export abstract class CountdownBasePhase extends CountdownBaseClock {
  private pendingTargetEvent = false;

  /** Recomputes value and state from the clock; never accumulates drift. @exception default-path */
  private evaluate(): void {
    const host = getCountdownHost(this);
    const direction = host.way();
    let now = host.pausedAt ?? host.clockNow();
    // A stopwatch never shows negative elapsed time. A countdown must not clamp:
    // adding time moves the deadline, not the clock.
    if (direction === 'up' && host.startedAt !== undefined)
      now = Math.max(now, host.startedAt + host.shift);
    const anchor = host.anchor(now);
    host.activeInstant = anchor === undefined ? undefined : anchor + host.shift;
    let remaining = 0;
    let elapsed = 0;
    let next: WarCountdownState;
    if (anchor === undefined) {
      const span = parseSpan(host.duration);
      remaining = direction === 'down' && host.usesStart() ? (span ?? 0) : 0;
      next = 'idle';
    } else if (direction === 'up') {
      elapsed = Math.max(0, now - (anchor + host.shift));
      next = host.pausedAt !== undefined ? 'paused' : 'running';
    } else {
      const deadline = anchor + host.shift;
      const calendar = host.workCalendar;
      remaining = calendar
        ? workingMs(now, deadline, calendar, safeZone(host.timeZone))
        : Math.max(0, deadline - now);
      if (host.pausedAt !== undefined) next = 'paused';
      else next = remaining <= 0 ? 'finished' : 'running';
    }
    if (next === 'idle' || remaining > host.peakMs) host.peakMs = remaining;
    host.remainingMs = remaining;
    host.elapsedMs = elapsed;
    this.nextState = next;
  }

  private nextState: WarCountdownState = 'idle';

  /** `waiting`, `early` (within `early-access` of the target) or `live` (finished). @exception default-path */
  private updatePhase(direction: WarCountdownDirection): void {
    const host = getCountdownHost(this);
    if (direction !== 'down') return;
    const early = parseSpan(host.earlyAccess);
    const next =
      host.current === 'finished'
        ? 'live'
        : early !== undefined &&
            host.current === 'running' &&
            host.remainingMs <= early
          ? 'early'
          : 'waiting';
    if (next === host.phase) return;
    const previous = host.phase;
    host.phase = next;
    this.setAttribute('data-phase', next);
    if (previous !== undefined)
      this.emit('phase-change', { phase: next, previous });
  }

  /** Applies the evaluated state, emits events, announces thresholds and arms the timer. @exception default-path */
  private settle(): void {
    const host = getCountdownHost(this);
    const previous = host.current;
    const next = this.nextState;
    const direction = host.way();
    host.current = next;
    this.setAttribute('data-state', next);
    this.toggleAttribute(
      'hidden',
      host.hideWhenFinished && next === 'finished',
    );
    this.updatePhase(direction);
    if (this.pendingTargetEvent) {
      this.pendingTargetEvent = false;
      this.emit<WarCountdownTargetDetail>('target-change', {
        index: host.activeIndex,
        target: host.activeInstant,
      });
    }
    if (next !== previous) {
      const word = this.t(
        `countdownState${next[0]!.toUpperCase()}${next.slice(1)}`,
      );
      host.note(word);
      if (host.verbosity === 'verbose') this.say(word);
      this.emit<WarCountdownStateDetail>('state-change', {
        state: next,
        previous,
      });
      if (next === 'finished')
        this.emit('finish', { target: host.activeInstant });
    }
    this.emit<WarCountdownTickDetail>('tick', {
      parts: splitTime(
        direction === 'up' ? host.elapsedMs : host.remainingMs,
        direction,
      ),
      remaining: host.remainingMs,
      elapsed: host.elapsedMs,
      state: next,
    });
    host.announce(direction, previous);
    this.feature<typeof import('./features/persist.js')>('persist')?.publish(
      this as unknown as WarCountdown,
    );
    host.arm();
  }

  private t(key: string, values?: Record<string, string | number>): string {
    const host = getCountdownHost(this);
    return host.i18n.message(key, values);
  }

  /** Queues a polite message; a burst within 150 ms is spoken once. Never when verbosity is off. */
  private say(text: string): void {
    const host = getCountdownHost(this);
    if (host.verbosity === 'off' || !text) return;
    host.burst.push(text);
    clearTimeout(host.burstTimer);
    host.burstTimer = setTimeout(() => {
      host.announcement = mergeBurst(host.burst);
      host.burst = [];
    }, 150);
  }
}
