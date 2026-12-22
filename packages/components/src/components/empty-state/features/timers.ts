/** Retry countdown and undo window, for `retry-in` and `undo`. */
import { clamp } from '../../../base/variants.js';
import { defaultEmptyStateClock } from '../reliability.js';
import type { EmptyStateHost } from '../empty-state-host.js';

/** Restarts the retry and undo timers. */
export function handleActionTimers(host: EmptyStateHost): void {
  host.retryTimer?.();
  host.undoTimer?.();
  const retry = clamp(host.retryIn, 0, 3_600_000);
  const undo = clamp(host.undo, 0, 3_600_000);
  host.remaining =
    host.type === 'error' && !host.loading ? Math.ceil(retry / 1000) : 0;
  host.undoActive = undo > 0 && !host.loading;
  if (!host.isConnected) return;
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
