import { parseSpan } from './countdown-time.js';
import { icsDataUrl, googleCalendarUrl } from './countdown-actions.js';
import type { WarCountdownAddDetail } from './countdown-types.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseScheduling } from './countdown-base-scheduling.js';

/** Public actions of the countdown: start, pause, resume, reset and add. */
export abstract class CountdownBaseActions extends CountdownBaseScheduling {
  /** Calendar link for the active target: `google` URL or an `ics` data URL. */
  calendarLink(kind: 'google' | 'ics' = 'google'): string | undefined {
    const host = getCountdownHost(this);
    const start = host.activeInstant;
    if (start === undefined) return undefined;
    const entry = {
      title:
        host.calendarTitle ||
        host.label ||
        host.i18n.message('countdownCalendarTitle'),
      details: host.calendarDetails,
      start,
      durationMs: parseSpan(host.calendarDuration) ?? 3_600_000,
    };
    return kind === 'ics' ? icsDataUrl(entry) : googleCalendarUrl(entry);
  }

  /** Replaces the target and restarts the run. Safe before the element is connected. */
  setTarget(value: string | number | Date | undefined): void {
    const host = getCountdownHost(this);
    host.target = value;
    host.clearRun();
    host.fired.clear();
    host.refresh();
  }

  /** Milliseconds left (or elapsed for a stopwatch), evaluated now. */
  getRemaining(): number {
    const host = getCountdownHost(this);
    host.evaluate();
    return host.way() === 'up' ? host.elapsedMs : host.remainingMs;
  }

  /** Starts a duration or stopwatch, or resumes when paused. */
  start(): void {
    const host = getCountdownHost(this);
    if (host.current === 'paused') this.resume();
    else if (host.current === 'idle' || host.current === 'finished')
      if (host.needsStart() || host.current === 'finished') {
        host.begin();
        host.refresh();
      }
  }

  /** Freezes the displayed time while keeping the schedule exact. */
  pause(): void {
    const host = getCountdownHost(this);
    if (host.current !== 'running') return;
    host.pausedAt = host.clockNow();
    host.refresh();
    this.emit('pause', { at: Date.now(), remaining: host.remainingMs });
  }

  /** Continues after `pause()`: the deadline moves by the paused time. */
  resume(): void {
    const host = getCountdownHost(this);
    if (host.pausedAt === undefined) return;
    host.shift += host.clockNow() - host.pausedAt;
    host.pausedAt = undefined;
    host.refresh();
    this.emit('resume', { at: Date.now(), remaining: host.remainingMs });
  }

  /** Returns to the start: a duration or stopwatch goes idle, a target restarts. */
  reset(): void {
    const host = getCountdownHost(this);
    host.startedAt = undefined;
    host.shift = 0;
    host.pausedAt = undefined;
    host.lastSeconds = undefined;
    host.fired.clear();
    if (host.autostart && host.needsStart()) host.begin();
    host.refresh();
    this.emit('reset', { at: Date.now() });
  }

  /** Resets and starts again, for resend timers and session extensions. */
  restart(): void {
    this.reset();
    this.start();
  }

  /** Auction rule: adds `extendMs` when the time left is within `windowMs`. Returns true when it extended. */
  extendIfWithin(windowMs: number, extendMs: number): boolean {
    const host = getCountdownHost(this);
    if (host.current !== 'running' || host.way() !== 'down') return false;
    const within = parseSpan(windowMs);
    const by = parseSpan(extendMs);
    if (within === undefined || by === undefined || host.remainingMs > within)
      return false;
    if (!this.add(by)) return false;
    this.emit('extend', { by, remaining: host.remainingMs });
    return true;
  }

  /** Adds (or, when negative, removes) time. Returns false for an invalid amount. */
  add(ms: number): boolean {
    const host = getCountdownHost(this);
    const amount = typeof ms === 'number' ? parseSpan(ms, true) : undefined;
    if (amount === undefined || typeof ms !== 'number') return false;
    host.shift += host.countDirection === 'up' ? -amount : amount;
    host.refresh();
    this.emit<WarCountdownAddDetail>('add', {
      ms: amount,
      remaining: host.remainingMs,
    });
    return true;
  }
}
