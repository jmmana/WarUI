/* Dragging a point of an `editable` radar chart. */
import type { RadarChartHost } from '../radar-chart-host.js';
import { polarPoint } from '../radar-math.js';

/** Sets the value of the dragged point from the pointer position on its axis. */
export function handleDrag(host: RadarChartHost, event: PointerEvent): void {
  if (!host.dragging || !(event.buttons & 1)) return;
  const mark = host.marks.find((m) => m.key === host.dragging);
  if (!mark) return;
  const box = host.renderRoot.querySelector('svg')!.getBoundingClientRect();
  const [cx, cy, r] = host.centre;
  const i = host.axes.findIndex((a) => a.name === mark.label);
  const [ax, ay] = polarPoint(0, 0, 1, host.angle(i));
  const f =
    ((event.clientX - box.x - cx) * ax + (event.clientY - box.y - cy) * ay) / r;
  const [low, high] = host.extent(host.axes[i]!);
  const raw = low + Math.min(1, Math.max(0, f)) * (high - low);
  const next = Math.round(raw / host.step) * host.step;
  if (next !== mark.value) host.setValue(mark.series!, mark.label, next);
}
