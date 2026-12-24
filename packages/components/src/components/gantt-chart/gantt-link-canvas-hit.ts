/** The painted link under the pointer. */
import type { Drawing } from './gantt-link-paint.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** True when the pointer is over the dates and not over a bar or a control. */
const isFree = (origin: Element): boolean =>
  !origin.closest?.('.bar, button, .link-menu, .link-editor, .grid-scroll');

/** The id of the topmost line within 5 px of the event, if any. */
export function getHit(
  host: WarGanttChart,
  canvas: HTMLCanvasElement | null,
  drawing: Drawing | undefined,
  event: MouseEvent,
): string | undefined {
  const context = canvas?.getContext('2d');
  if (!canvas || !context || !drawing || !host.linkSelection) return;
  if (!isFree(event.composedPath()[0] as Element)) return;
  const rect = canvas.getBoundingClientRect();
  const { box, items, view } = drawing;
  const along = view.rtl
    ? rect.right - event.clientX
    : event.clientX - rect.left;
  const x = along + box.left;
  const y = event.clientY - rect.top + box.top;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.lineWidth = 10;
  // The line drawn last is on top: it is asked first.
  const found = [...items]
    .reverse()
    .find(
      (item) =>
        !item.shown.merged &&
        item.path &&
        context.isPointInStroke(item.path, x, y),
    );
  context.restore();
  return found?.id;
}
