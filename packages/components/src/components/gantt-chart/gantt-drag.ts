import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { createAutoScroll } from './gantt-autoscroll.js';
import { applyChange } from './gantt-commit.js';
import type { EditController } from './gantt-edit-controller.js';
import { computeLayout, getData, getRows } from './gantt-state.js';
import type { WarGanttChangeReason } from './gantt-types.js';
import { measureLane } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Pixels a pointer moves before a press becomes a drag. */
const DRAG_THRESHOLD = 3;

interface Drag {
  editor: EditController;
  node: GanttNode;
  kind: string;
  x: number;
  /** Horizontal scroll and first day drawn when the drag began. */
  scrollX: number;
  firstDay: number;
  dayWidth: number;
  /** Width of the bar, to turn pixels into progress. */
  width: number;
  isMoved: boolean;
}

/** The sideways scroll of the timeline and the first day it draws. */
function measureOrigin(host: WarGanttChart): [number, number] {
  const scroller = host.renderRoot.querySelector('.scroller');
  const { range } = computeLayout(host, measureLane(host));
  return [scroller?.scrollLeft ?? 0, range.start];
}

/** Follows the pointer until it is released, cancelled or Escape is pressed. */
function handlePointerDrag(
  drag: Drag,
  handleMove: (event: PointerEvent) => void,
  handleDrop: (event: PointerEvent) => void,
): void {
  const { editor } = drag;
  const window = editor.host.ownerDocument.defaultView!;
  const scroll = createAutoScroll(
    editor.host,
    drag.kind.startsWith('link'),
    handleMove,
  );
  const move = (event: PointerEvent) => {
    if (Math.abs(event.clientX - drag.x) > DRAG_THRESHOLD) drag.isMoved = true;
    if (!drag.isMoved) return;
    handleMove(event);
    scroll.handleMove(event);
  };
  const up = (event: PointerEvent) => {
    stop();
    if (drag.isMoved || drag.kind.startsWith('link')) handleDrop(event);
    editor.host.draft = undefined;
  };
  const cancel = () => {
    stop();
    editor.host.draft = undefined;
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === 'Escape') cancel();
  };
  const stop = () => {
    scroll.stop();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('keydown', key);
    editor.stopDrag = undefined;
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('keydown', key);
  editor.stopDrag = cancel;
}

/** Previews a move, a resize or a new progress while the pointer moves. */
function handleBarMove(drag: Drag, event: PointerEvent): void {
  const { editor, node } = drag;
  const { isRtl } = editor.host.viewport;
  // Pixels travelled over the dates: pointer, scroll and a range that grew.
  const [scrollX, firstDay] = measureOrigin(editor.host);
  const delta =
    (event.clientX - drag.x + scrollX - drag.scrollX) * (isRtl ? -1 : 1) +
    (firstDay - drag.firstDay) * drag.dayWidth;
  const reason = drag.kind as WarGanttChangeReason;
  const amount =
    reason === 'progress'
      ? Math.round(node.progress + (delta / drag.width) * 100)
      : Math.round(delta / drag.dayWidth);
  editor.host.draft = editor.computeDraft(node, reason, amount);
}

/** Links to the bar of the row under the pointer: its half says start or finish. */
function handleLinkDrop(drag: Drag, event: PointerEvent): void {
  const { editor, node, kind } = drag;
  const { host } = editor;
  const body = host.renderRoot.querySelector('.body')!.getBoundingClientRect();
  const at = Math.floor((event.clientY - body.top) / host.rowHeight);
  const other = getRows(host).rows[at];
  if (!other || other === node) return;
  const bar = [...host.renderRoot.querySelectorAll<HTMLElement>('.bar')].find(
    (item) => item.dataset['id'] === other.id,
  );
  const box = bar?.getBoundingClientRect();
  const isAfter = box && event.clientX > box.left + box.width / 2;
  const isEnd = box ? isAfter !== host.viewport.isRtl : false;
  const from = kind === 'link-end' ? 'F' : 'S';
  editor.createLink(node, other, `${from}${isEnd ? 'F' : 'S'}`);
}

/** Starts dragging a bar or one of its handles. */
export function createDrag(
  editor: EditController,
  event: PointerEvent,
  target: HTMLElement,
): void {
  const { host } = editor;
  const grip = target.closest<HTMLElement>('[data-drag]');
  const bar = target.closest<HTMLElement>('.bar');
  const node = getData(host).model.byId.get(bar?.dataset['id'] ?? '');
  if (!grip || !node || node.task.readonly || editor.stopDrag) return;
  event.preventDefault();
  const [scrollX, firstDay] = measureOrigin(host);
  const drag: Drag = {
    editor,
    node,
    kind: grip === bar ? 'move' : grip.dataset['drag']!,
    x: event.clientX,
    scrollX,
    firstDay,
    dayWidth: computeLayout(host, measureLane(host)).dayWidth,
    width: bar!.getBoundingClientRect().width || 1,
    isMoved: false,
  };
  const isLink = drag.kind.startsWith('link');
  handlePointerDrag(
    drag,
    (e) => {
      if (!isLink) handleBarMove(drag, e);
    },
    (e) => {
      if (isLink) return handleLinkDrop(drag, e);
      const reason = drag.kind as WarGanttChangeReason;
      const draft = host.draft;
      if (draft) void applyChange(host, node, draft, reason);
    },
  );
}
