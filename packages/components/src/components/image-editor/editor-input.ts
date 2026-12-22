/** Pointers, wheel and keys on the editor; the open tool gets them first. */
import { startPan } from '../../base/pointer-pan.js';
import type { EditorController } from './editor-controller.js';

interface Touches {
  points: Map<number, [number, number]>;
  distance: number;
}

const touches = new WeakMap<EditorController, Touches>();

/** Two fingers zoom and pan; the gesture of the first one is dropped. */
function handlePinch(editor: EditorController, state: Touches): void {
  const [a, b] = [...state.points.values()];
  if (!a || !b) return;
  const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const anchor = editor.stage.anchorOf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  if (state.distance) editor.stage.zoomBy(distance / state.distance, anchor);
  state.distance = distance;
}

/** Keeps track of fingers until they lift. */
function handleFingers(editor: EditorController, event: PointerEvent): Touches {
  let state = touches.get(editor);
  if (!state) touches.set(editor, (state = { points: new Map(), distance: 0 }));
  const { points } = state;
  points.set(event.pointerId, [event.clientX, event.clientY]);
  const move = (e: PointerEvent) => {
    if (e.pointerId !== event.pointerId) return;
    points.set(e.pointerId, [e.clientX, e.clientY]);
    if (points.size > 1) handlePinch(editor, state);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== event.pointerId) return;
    points.delete(e.pointerId);
    state.distance = 0;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  return state;
}

/** A press on the stage: pinch, the tool's gesture, or a pan. */
export function handlePointerDown(
  editor: EditorController,
  event: PointerEvent,
): void {
  if (!editor.image || event.button !== 0) return;
  if (handleFingers(editor, event).points.size > 1) {
    editor.draft = null;
    editor.host.requestUpdate();
    return;
  }
  if (editor.toolModule?.pointerDown?.(editor, event)) return;
  let last: [number, number] = [0, 0];
  event.preventDefault();
  (event.currentTarget as HTMLElement).focus({ preventScroll: true });
  startPan(event, [0, 0], ([x, y]) => {
    if (touches.get(editor)!.points.size > 1) return;
    editor.stage.panBy(x - last[0], y - last[1]);
    last = [x, y];
  });
}

/** Ctrl or Command with the wheel (also a trackpad pinch) zooms. */
export function handleWheel(editor: EditorController, event: WheelEvent): void {
  if (!(event.ctrlKey || event.metaKey) || !editor.image) return;
  event.preventDefault();
  editor.stage.zoomBy(
    Math.exp(-event.deltaY / 200),
    editor.stage.anchorOf(event.clientX, event.clientY),
  );
}

/** Undo and redo from anywhere in the editor except inside a text field. */
function handleHistoryKey(
  editor: EditorController,
  event: KeyboardEvent,
): boolean {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return false;
  const field = event.composedPath()[0] as HTMLElement;
  if (field.matches?.('textarea, input[type=text], input[type=number]'))
    return false;
  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) editor.undo();
  else if (key === 'y' || (key === 'z' && event.shiftKey)) editor.redo();
  else return false;
  return true;
}

/** Zoom and pan keys of the focused stage. */
function handleViewKey(
  editor: EditorController,
  event: KeyboardEvent,
): boolean {
  const { stage } = editor;
  const step = event.shiftKey ? 100 : 20;
  const actions: Record<string, () => void> = {
    '+': () => stage.zoomBy(1.25),
    '=': () => stage.zoomBy(1.25),
    '-': () => stage.zoomBy(0.8),
    '0': () => {
      stage.reset();
      editor.host.requestUpdate();
    },
    ArrowLeft: () => stage.panBy(step, 0),
    ArrowRight: () => stage.panBy(-step, 0),
    ArrowUp: () => stage.panBy(0, step),
    ArrowDown: () => stage.panBy(0, -step),
  };
  const action = actions[event.key];
  action?.();
  return Boolean(action);
}

/** Handles the keys of the editor. */
export function handleKeyDown(
  editor: EditorController,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || !editor.image) return;
  const target = event.composedPath()[0] as HTMLElement;
  const onStage = Boolean(target.closest?.('.stage'));
  const taken =
    handleHistoryKey(editor, event) ||
    (onStage &&
      !(event.ctrlKey || event.metaKey) &&
      (editor.toolModule?.keyDown?.(editor, event) ||
        handleViewKey(editor, event)));
  if (!taken) return;
  event.preventDefault();
  event.stopPropagation();
}
