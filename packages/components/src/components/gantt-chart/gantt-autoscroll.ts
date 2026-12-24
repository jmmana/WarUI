/** Scrolls the timeline while something is dragged near one of its edges. */
import { getTimeline, syncPanes } from './gantt-scroll.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Distance to an edge, in pixels, where scrolling starts. */
const EDGE_SIZE = 40;
/** Most pixels scrolled in one frame. */
const MAX_STEP = 18;

/** Pixels to scroll on one axis; negative towards the low edge. */
function computeStep(at: number, low: number, high: number): number {
  const depth = Math.max(low + EDGE_SIZE - at, 0);
  const beyond = Math.max(at - (high - EDGE_SIZE), 0);
  const step = (value: number) =>
    Math.min(MAX_STEP, Math.ceil((value / EDGE_SIZE) * MAX_STEP));
  return step(beyond) - step(depth);
}

export interface AutoScroll {
  /** Follows the latest pointer position. */
  handleMove: (event: PointerEvent) => void;
  stop: () => void;
}

/** Calls `handleScroll` with the last pointer event after each scrolled frame. */
export function createAutoScroll(
  host: WarGanttChart,
  isVertical: boolean,
  handleScroll: (event: PointerEvent) => void,
): AutoScroll {
  const view = host.ownerDocument.defaultView!;
  let last: PointerEvent | undefined;
  let frame = 0;
  const run = () => {
    frame = 0;
    const scroller = getTimeline(host);
    if (!scroller || !last) return;
    const box = scroller.getBoundingClientRect();
    const dx = computeStep(last.clientX, box.left, box.right);
    const dy = isVertical
      ? computeStep(last.clientY, box.top + host.rowHeight, box.bottom)
      : 0;
    if (!dx && !dy) return;
    const from = [scroller.scrollLeft, scroller.scrollTop];
    scroller.scrollBy(dx, dy);
    syncPanes(host, scroller);
    if (from[0] !== scroller.scrollLeft || from[1] !== scroller.scrollTop)
      handleScroll(last);
    frame = view.requestAnimationFrame(run);
  };
  return {
    handleMove(event) {
      last = event;
      frame ||= view.requestAnimationFrame(run);
    },
    stop() {
      view.cancelAnimationFrame(frame);
      last = undefined;
    },
  };
}
