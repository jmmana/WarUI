/** Retry countdown and undo window, for `retry-in` and `undo`. */
import { defaultEmptyStateClock } from '../reliability.js';
import type { EmptyStateHost } from '../empty-state-host.js';

/** Schedules the retry countdown and the end of the undo window. */
export function handleActionTimers(host: EmptyStateHost, retry: number, undo: number): void {
  const clock = host.clock ?? defaultEmptyStateClock;
  if (host.remaining) {
    const deadline = clock.now() + retry;
    const tick = () => {
      const timeLeft = deadline - clock.now();
      host.remaining = Math.max(0, Math.ceil(timeLeft / 1000));
      if (timeLeft > 0) {
        host.retryTimer = clock.schedule(tick, Math.min(timeLeft, 1000));
      } else if (!host.hidden && !host.dismissed) {
        host.action('retry', 'timer');
      }
    };
    host.retryTimer = clock.schedule(tick, Math.min(retry, 1000));
  }
  if (host.undoActive)
    host.undoTimer = clock.schedule(() => {
      host.undoActive = false;
    }, undo);
}
