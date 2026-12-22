import type { WarCountdown } from './war-countdown.js';
import { parseTarget, parseThresholds } from './countdown-time.js';
import type { WarCountdownDirection } from './countdown-types.js';
import { crossedAll } from './countdown-actions.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBasePhase } from './countdown-base-phase.js';

/** Start scheduling, persistence, state changes and thresholds of the countdown. */
export abstract class CountdownBaseScheduling extends CountdownBasePhase {
  private observer: IntersectionObserver | undefined;

  /** Starts per the explicit rule: `start-at` instant first, then `start-when="visible"`; otherwise manual or `autostart`. @exception default-path */
  private scheduleStart(): void {
    const host = getCountdownHost(this);
    clearTimeout(host.startTimer);
    this.observer?.disconnect();
    if (!host.usesStart()) return;
    const at = parseTarget(host.startAt, host.timeZone);
    if (at !== undefined) {
      const wait = at - host.clockNow();
      if (wait <= 0) host.start();
      else
        host.startTimer = setTimeout(
          () => host.start(),
          Math.min(wait, 2 ** 31 - 1),
        );
      return;
    }
    if (
      host.startWhen === 'visible' &&
      typeof IntersectionObserver === 'function'
    ) {
      this.observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.observer?.disconnect();
          host.start();
        }
      });
      this.observer.observe(this);
    } else if (host.startWhen === 'load') host.start();
  }

  /** Persist and cross-tab sync live in a lazily loaded feature. @exception default-path */
  private syncPersist(): void {
    const persist =
      this.feature<typeof import('./features/persist.js')>('persist');
    if (!persist || persist === this.persistLoaded) return;
    this.persistLoaded = persist;
    persist.openSync(this as unknown as WarCountdown);
    persist.restore(this as unknown as WarCountdown);
  }

  private persistLoaded: object | undefined;

  private apply(raw: string): void {
    const host = getCountdownHost(this);
    host.lastSnapshot = raw;
    if (!raw) {
      host.startedAt = undefined;
      host.shift = 0;
      host.pausedAt = undefined;
      host.lastSeconds = undefined;
      host.fired.clear();
    } else {
      try {
        const v = JSON.parse(raw) as { s: number; h: number; p: number | null };
        if (![v.s, v.h].every(Number.isFinite)) return;
        host.startedAt = v.s;
        host.shift = v.h;
        host.pausedAt = typeof v.p === 'number' ? v.p : undefined;
      } catch {
        return;
      }
    }
    host.refresh();
  }

  /** Fires `war-milestone`, `war-reminder` and `war-cue` once per threshold, even when time jumped past several. @exception default-path */
  private fireThresholds(
    before: number | undefined,
    seconds: number,
    direction: WarCountdownDirection,
  ): void {
    const host = getCountdownHost(this);
    if (before === undefined || host.current === 'paused') return;
    for (const [kind, list] of [
      ['milestone', host.milestones],
      ['reminder', host.reminders],
      ['cue', host.cueAt],
    ] as const) {
      const thresholds = parseThresholds(list);
      for (const at of crossedAll(thresholds, before, seconds, direction)) {
        const id = `${kind}:${at}`;
        if (host.fired.has(id)) continue;
        host.fired.add(id);
        this.emit(kind, {
          at,
          remaining: host.remainingMs,
          elapsed: host.elapsedMs,
        });
      }
    }
  }
}
