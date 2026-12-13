import { createToaster } from './toast-store.js';
import type { WarToastPool } from './toast-pool.js';

export interface WarToastPerfSample {
  fps: number;
  frames: number;
  longFrames: number;
  visible: number;
  queued: number;
  timers: number;
  poolReused: number;
  announcements: number;
  announcementsPerSecond: number;
}

export interface WarToastPerfMonitor {
  sample(): WarToastPerfSample;
  /** Appends a small fixed overlay to `host`; returns the element. */
  showOverlay(host?: Element): HTMLElement;
  stop(): void;
}

export interface WarToastPerfOptions {
  toasterId?: string;
  pool?: Pick<WarToastPool<unknown>, 'stats'>;
  /** Injectable frame source for tests. */
  requestFrame?: (callback: (time: number) => void) => number;
  cancelFrame?: (handle: number) => void;
  now?: () => number;
  onSample?: (sample: WarToastPerfSample) => void;
}

/**
 * Local-only instrumentation: frame rate, queue depth, pool reuse and the
 * announcement rate. Nothing is stored beyond the page and nothing is sent.
 */
export function startToastPerfMonitor(
  options: WarToastPerfOptions = {},
): WarToastPerfMonitor {
  const store = createToaster({ id: options.toasterId ?? 'default' });
  const now = options.now ?? (() => performance.now());
  const request =
    options.requestFrame ?? ((callback) => requestAnimationFrame(callback));
  const cancel =
    options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle));
  let frames = 0;
  let longFrames = 0;
  let announcements = 0;
  let last = now();
  const started = last;
  let handle = 0;
  const tick = () => {
    const time = now();
    frames += 1;
    if (time - last > 50) longFrames += 1;
    last = time;
    handle = request(tick);
  };
  handle = request(tick);
  const stopAnnouncements = store.announcer.subscribe(() => {
    announcements += 1;
  });
  const sample = (): WarToastPerfSample => {
    const seconds = Math.max((now() - started) / 1000, 0.001);
    const debug = store.getDebugState();
    const result: WarToastPerfSample = {
      fps: Math.round(frames / seconds),
      frames,
      longFrames,
      visible: debug.toasts.length - debug.queued,
      queued: debug.queued,
      timers: debug.timers,
      poolReused: options.pool?.stats.reused ?? 0,
      announcements,
      announcementsPerSecond: Number((announcements / seconds).toFixed(2)),
    };
    options.onSample?.(result);
    return result;
  };
  let overlay: HTMLElement | undefined;
  let refresh: ReturnType<typeof setInterval> | undefined;
  return {
    sample,
    showOverlay(host = document.body) {
      overlay?.remove();
      overlay = document.createElement('pre');
      overlay.setAttribute('data-war-toast-perf', '');
      overlay.setAttribute('aria-hidden', 'true');
      const render = () => {
        const s = sample();
        overlay!.textContent = [
          `fps ${s.fps}  long frames ${s.longFrames}`,
          `visible ${s.visible}  queued ${s.queued}  timers ${s.timers}`,
          `pool reuse ${s.poolReused}`,
          `announcements ${s.announcements} (${s.announcementsPerSecond}/s)`,
        ].join('\n');
      };
      render();
      refresh = setInterval(render, 500);
      host.append(overlay);
      return overlay;
    },
    stop() {
      cancel(handle);
      stopAnnouncements();
      if (refresh !== undefined) clearInterval(refresh);
      overlay?.remove();
    },
  };
}
