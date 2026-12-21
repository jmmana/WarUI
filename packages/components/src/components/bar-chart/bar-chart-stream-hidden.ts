
import type { StreamController } from './bar-chart-stream.js';

export function updateHiddenState(c: StreamController, hidden: boolean): void {
  if (hidden === c.hidden) return;
  c.hidden = hidden;
  c.host.emit('visibility-changed', { visible: !hidden });
  if (!hidden && c.updates && !c.paused) c.flush();
}
