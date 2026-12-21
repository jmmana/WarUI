import type { WarBarChartRecord } from './bar-chart-stream-types.js';
import type { StreamController } from './bar-chart-stream.js';

/** Opens the live source. */
export function openLiveSource(c: StreamController): void {
  const source = c.options.source;
  c.disconnect();
  if (!source) return;
  c.source = source;
  let isLive = true;
  const push = (value: unknown) => {
    if (!isLive) return;
    try {
      const mapped =
        c.options.sourceMapper?.(value) ?? (value as WarBarChartRecord);
      c.append(mapped);
    } catch (error) {
      c.host.emit('source-error', { error: String(error) });
    }
  };
  if (typeof source === 'function') {
    const stop = source(push);
    c.stopSource = () => {
      isLive = false;
      stop?.();
    };
    return;
  }
  const iterator = source[Symbol.asyncIterator]();
  c.stopSource = () => {
    isLive = false;
    void iterator.return?.();
  };
  void (async () => {
    try {
      while (isLive) {
        const step: IteratorResult<unknown> = await iterator.next();
        if (step.done) break;
        push(step.value);
      }
      if (isLive) c.host.emit('source-ended', {});
    } catch (error) {
      c.host.emit('source-error', { error: String(error) });
    }
  })();
}

/** Syncs the visibility watch. */
export function syncVisibilityWatch(c: StreamController): void {
  document.addEventListener('visibilitychange', c.onVisibility);
  if (typeof IntersectionObserver === 'undefined') return;
  c.observer = new IntersectionObserver(([entry]) => {
    if (c.host.liveRender?.offscreenBehavior === 'pause')
      c.setHidden(!entry?.isIntersecting);
  });
  c.observer.observe(c.host.element);
}

/** Syncs the live stream. */
export function syncLiveStream(c: StreamController): void {
  document.removeEventListener('visibilitychange', c.onVisibility);
  c.observer?.disconnect();
  c.disconnect();
  c.source = undefined;
  c.stop();
  for (const timer of [c.timer, c.staleTimer, c.resumeTimer])
    clearTimeout(timer);
  c.timer = undefined;
  cancelAnimationFrame(c.tween);
}
