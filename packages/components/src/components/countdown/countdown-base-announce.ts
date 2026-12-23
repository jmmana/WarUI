import { spokenDuration, splitTime, parseThresholds, crossedThreshold } from './countdown-time.js';
import { joinParts } from './countdown-a11y.js';
import type { WarCountdownDirection, WarCountdownState } from './countdown-types.js';
import { getCountdownHost } from './countdown-host.js';
import { CountdownBaseActions } from './countdown-base-actions.js';

/** Descriptions, announcements and timers of the countdown.
 *
 * @csspart base - Timer element.
 * @csspart value - Formatted time.
 * @csspart announcement - Visually hidden polite live region.
 * @fires {CustomEvent<{remaining:number,elapsed:number,state:string}>} war-tick - After every update of the value.
 * @fires {CustomEvent<{target:number|undefined}>} war-finish - The countdown reached zero.
 * @fires {CustomEvent<{state:string,previous:string}>} war-state-change - State changed.
 * @fires {CustomEvent<{ms:number,remaining:number}>} war-add - Time was added or removed with `add()`.
 * @fires {CustomEvent<{index:number,target:number}>} war-target-change - The active entry of `targets` changed.
 */
export abstract class CountdownBaseAnnounce extends CountdownBaseActions {
  /** The countdown as readable text: name, time in words, state and description. */
  describe(): string {
    const host = getCountdownHost(this);
    const direction = host.way();
    const ms = direction === 'up' ? host.elapsedMs : host.remainingMs;
    const time = spokenDuration(splitTime(ms, direction), host.i18n.locale);
    return joinParts([
      host.label,
      host.current === 'finished'
        ? host.t('countdownFinished')
        : host.t(
            direction === 'up' ? 'countdownElapsed' : 'countdownRemaining',
            { time },
          ),
      host.t(
        `countdownState${host.current[0]!.toUpperCase()}${host.current.slice(1)}`,
      ),
      host.description,
    ]);
  }

  /** Speaks the time now, on demand (also the `I` key). */
  announceNow(): string {
    const host = getCountdownHost(this);
    const text = this.describe();
    host.announcement = '';
    queueMicrotask(() => {
      host.announcement = text;
    });
    return text;
  }

  /** What changed since the last request, in words; clears the record and fires `war-change-summary`. */
  describeChanges(): string {
    const host = getCountdownHost(this);
    const label = host.label ?? '';
    const summary = host.changeLog.length
      ? host.t('countdownChanges', {
          label,
          changes: host.changeLog.join(', '),
        })
      : host.t('countdownNoChanges', { label });
    host.changeLog = [];
    this.emit('change-summary', { summary });
    return summary;
  }

  private note(text: string): void {
    const host = getCountdownHost(this);
    host.changeLog.push(text);
    if (host.changeLog.length > 20) host.changeLog.shift();
  }

  /** Queues a message. Ignored while the host is disconnected. */
  private announce(
    direction: WarCountdownDirection,
    previous: WarCountdownState,
  ): void {
    const host = getCountdownHost(this);
    const thresholds = parseThresholds(host.announceAt);
    const seconds = splitTime(
      direction === 'up' ? host.elapsedMs : host.remainingMs,
      direction,
    ).total;
    const before = host.lastSeconds;
    host.lastSeconds = seconds;
    host.fireThresholds(before, seconds, direction);
    if (!thresholds.length || before === undefined || host.current === 'paused')
      return;
    const hit = crossedThreshold(thresholds, before, seconds, direction);
    if (hit === undefined) return;
    if (
      direction === 'down' &&
      seconds === 0 &&
      host.current === 'finished' &&
      previous !== 'finished'
    ) {
      host.announcement = host.i18n.message('countdownFinished');
      return;
    }
    const time = spokenDuration(splitTime(hit * 1000, 'up'), host.i18n.locale);
    host.announcement = host.i18n.message(
      direction === 'up' ? 'countdownElapsed' : 'countdownRemaining',
      { time },
    );
  }

  /** Executes stopTimer for ToasterStore. */
  private stopTimer(): void {
    const host = getCountdownHost(this);
    if (host.timer !== undefined) clearTimeout(host.timer);
    host.timer = undefined;
  }

  /** Timers cannot wait longer than 32 bits of milliseconds, so long waits are chained. */
  private arm(): void {
    const host = getCountdownHost(this);
    this.stopTimer();
    if (!this.isConnected || host.current !== 'running' || host.manualClock())
      return;
    const step = host.intervalMs();
    const ms =
      host.way() === 'up'
        ? step - (host.elapsedMs % step)
        : host.workCalendar
          ? step
          : host.remainingMs % step || step;
    host.timer = setTimeout(
      () => {
        host.timer = undefined;
        this.refresh();
      },
      Math.max(1, ms),
    );
  }

  /** Re-evaluates immediately and re-renders. */
  private refresh(): void {
    const host = getCountdownHost(this);
    host.evaluate();
    host.settle();
    this.requestUpdate();
  }
}
