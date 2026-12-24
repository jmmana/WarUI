/** The line that follows the pointer while a link is drawn. */
import type { WarGanttChart } from './war-gantt-chart.js';

/** A dashed line from where the press was to where the pointer is. */
export function createLinkBand(host: WarGanttChart, x: number, y: number) {
  const frame = host.renderRoot.querySelector<HTMLElement>('.frame')!;
  const line = host.ownerDocument.createElement('div');
  line.className = 'link-band';
  return {
    move(event: PointerEvent): void {
      const box = frame.getBoundingClientRect();
      const [dx, dy] = [event.clientX - x, event.clientY - y];
      line.style.left = `${x - box.left}px`;
      line.style.top = `${y - box.top}px`;
      line.style.width = `${Math.hypot(dx, dy)}px`;
      line.style.rotate = `${Math.atan2(dy, dx)}rad`;
      if (!line.isConnected) frame.append(line);
    },
    remove: () => line.remove(),
  };
}
