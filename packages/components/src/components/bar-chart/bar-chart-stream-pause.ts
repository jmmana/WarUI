import type { StreamController } from './bar-chart-stream.js';

export function pauseLiveStream(c: StreamController, reason = 'api'): void {
  if (c.paused) return;
  c.paused = true;
  c.autoReason = reason === 'api' ? '' : reason;
  clearTimeout(c.timer);
  c.timer = undefined;
  c.host.emit('paused', { reason });
  c.host.requestUpdate();
}

export function resumeLiveStream(c: StreamController, reason = 'api'): void {
  clearTimeout(c.resumeTimer);
  if (!c.paused) return;
  c.paused = false;
  c.autoReason = '';
  const queued = c.queue.flat();
  c.queue = [];
  if (queued.length) c.take(queued);
  c.flush();
  c.host.emit('resumed', { reason });
  c.host.requestUpdate();
}
