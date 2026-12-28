import { getRowAt } from './gantt-row-geometry.js';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import { createAutoScroll } from './gantt-autoscroll.js';
import { applyChange, formatSpan } from './gantt-commit.js';
import { createLinkBand } from './gantt-link-band.js';
import {
  handleLinkPreviewEnd,
  syncLinkPreview,
  type LinkTarget,
} from './gantt-link-preview.js';
import type { EditController } from './gantt-edit-controller.js';
import { getTimeline } from './gantt-scroll.js';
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
  y: number;
  /** Horizontal scroll and first day drawn when the drag began. */
  scrollX: number;
  firstDay: number;
  dayWidth: number;
  /** Width of the bar, to turn pixels into progress. */
  width: number;
  isMoved: boolean;
  /** A link drawn has been off its own bar, so that bar can now be judged. */
  hasLeft?: boolean;
}

/** True once the pointer left the press: a link may be drawn straight down. */
function isFar(drag: Drag, event: PointerEvent): boolean {
  const down = drag.kind.startsWith('link') ? event.clientY - drag.y : 0;
  return Math.hypot(event.clientX - drag.x, down) > DRAG_THRESHOLD;
}

/** The sideways scroll of the timeline and the first day it draws. */
function measureOrigin(host: WarGanttChart): [number, number] {
  const scroller = getTimeline(host);
  const { range } = computeLayout(host, measureLane(host));
  return [scroller?.scrollLeft ?? 0, range.start];
}

/** The task and the dates the drag would give it. */
function emitDrag(drag: Drag, name: string, cancelled?: boolean): boolean {
  const { node, editor } = drag;
  if (drag.kind.startsWith('link')) return true;
  const span = cancelled ? node : (editor.host.draft ?? node);
  const detail = {
    ...formatSpan(node.id, span),
    task: node.task,
    ...(cancelled ? { cancelled } : {}),
  };
  return editor.host.emitEvent(name, detail, name === 'task-drag-start');
}

/** `war-task-drag-start`; false when a listener refuses the drag. */
const emitDragStart = (drag: Drag) => emitDrag(drag, 'task-drag-start');

/** Adds several listeners and returns what removes them all. */
function applyListeners(
  window: Window,
  handlers: Record<string, (event: never) => void>,
): () => void {
  const list = Object.entries(handlers) as [string, EventListener][];
  for (const [name, handle] of list) window.addEventListener(name, handle);
  return () => {
    for (const [name, handle] of list) window.removeEventListener(name, handle);
  };
}

/** Escape gives the drag up. */
function handleEscape(event: KeyboardEvent, cancel: () => void): void {
  if (event.key === 'Escape') cancel();
}

/** Follows the pointer until it is released, cancelled or Escape is pressed. */
function handlePointerDrag(
  drag: Drag,
  handleMove: (event: PointerEvent) => void,
  handleDrop: (event: PointerEvent) => void,
  handleEnd: () => void,
): void {
  const { editor } = drag;
  const window = editor.host.ownerDocument.defaultView!;
  const scroll = createAutoScroll(
    editor.host,
    drag.kind.startsWith('link'),
    handleMove,
  );
  const move = (event: PointerEvent) => {
    if (!drag.isMoved && isFar(drag, event)) {
      if (!emitDragStart(drag)) return cancel();
      drag.isMoved = true;
    }
    if (!drag.isMoved) return;
    handleMove(event);
    scroll.handleMove(event);
  };
  const up = (event: PointerEvent) => {
    stop();
    if (drag.isMoved) emitDrag(drag, 'task-drag-end');
    if (drag.isMoved || drag.kind.startsWith('link')) handleDrop(event);
    editor.host.draft = undefined;
  };
  const cancel = () => {
    stop();
    if (drag.isMoved) emitDrag(drag, 'task-drag-end', true);
    editor.host.draft = undefined;
  };
  const unlisten = applyListeners(window, {
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    keydown: (event: KeyboardEvent) => handleEscape(event, cancel),
    blur: cancel,
  });
  const stop = () => {
    scroll.stop();
    unlisten();
    handleEnd();
    editor.stopDrag = undefined;
    // A zoom asked for during the drag is applied by the next update.
    editor.host.requestUpdate();
  };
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
  const old = editor.host.draft ?? { ...node, progress: node.progress };
  const draft = editor.computeDraft(node, reason, amount);
  editor.host.draft = draft;
  // Only a new set of dates is worth telling: at most one event per step.
  if (
    draft.start !== old.start ||
    draft.end !== old.end ||
    draft.progress !== old.progress
  )
    emitDrag(drag, 'task-drag');
}

/** The bar of the row under the pointer: its half says start or finish. */
function getLinkTarget(
  drag: Drag,
  event: PointerEvent,
): LinkTarget | undefined {
  const { editor, node, kind } = drag;
  const { host } = editor;
  const body = host.renderRoot
    .querySelector('.timeline-pane .body')!
    .getBoundingClientRect();
  const at = getRowAt(host, event.clientY - body.top);
  const other = getRows(host).rows[at];
  if (!other) return undefined;
  const box = [...host.renderRoot.querySelectorAll<HTMLElement>('.bar')]
    .find((item) => item.dataset['id'] === other.id)
    ?.getBoundingClientRect();
  // Empty space beside the bar links nothing; its connectors reach outside it.
  const isOver =
    box && event.clientX >= box.left - 24 && event.clientX <= box.right + 24;
  if (!isOver) return undefined;
  const isEnd =
    event.clientX > box.left + box.width / 2 !== host.viewport.isRtl;
  const from = kind === 'link-end' ? 'F' : 'S';
  const type: GanttLinkType = `${from}${isEnd ? 'F' : 'S'}`;
  return { from: node.id, to: other.id, type, row: other.id };
}

/**
 * Marks the bar under the pointer. The one the link starts on is not judged
 * until the pointer has been somewhere else.
 */
function syncDragPreview(drag: Drag, event: PointerEvent): void {
  const target = getLinkTarget(drag, event);
  const isOwn = target?.to === drag.node.id;
  drag.hasLeft ||= !isOwn;
  const judged = isOwn && !drag.hasLeft ? undefined : target;
  syncLinkPreview(drag.editor.host, judged);
}

/** Links to the bar the pointer was released on. */
function handleLinkDrop(drag: Drag, event: PointerEvent): void {
  const target = getLinkTarget(drag, event);
  if (!target || target.to === drag.node.id) return;
  const other = getData(drag.editor.host).model.byId.get(target.to)!;
  drag.editor.createLink(drag.node, other, target.type);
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
  bar!.focus({ preventScroll: true });
  const [scrollX, firstDay] = measureOrigin(host);
  const drag: Drag = {
    editor,
    node,
    kind: grip === bar ? 'move' : grip.dataset['drag']!,
    x: event.clientX,
    y: event.clientY,
    scrollX,
    firstDay,
    dayWidth: computeLayout(host, measureLane(host)).dayWidth,
    width: bar!.getBoundingClientRect().width || 1,
    isMoved: false,
  };
  const isLink = drag.kind.startsWith('link');
  const band = isLink ? createLinkBand(host, drag.x, drag.y) : undefined;
  handlePointerDrag(
    drag,
    (e) => {
      if (!band) return handleBarMove(drag, e);
      band.move(e);
      syncDragPreview(drag, e);
    },
    (e) => {
      if (isLink) return handleLinkDrop(drag, e);
      const reason = drag.kind as WarGanttChangeReason;
      const draft = host.draft;
      if (draft) void applyChange(host, node, draft, reason);
    },
    () => {
      band?.remove();
      handleLinkPreviewEnd(host);
    },
  );
}
