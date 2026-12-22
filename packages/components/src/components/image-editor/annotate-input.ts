/** Drawing, selecting, moving and reshaping with a pointer or the keyboard. */
import {
  dragAnnotationHandle,
  handlePoints,
  hitAnnotation,
  moveAnnotation,
} from '@warlockcode/warui-core/image-editor/annotations';
import {
  apply,
  type Point,
} from '@warlockcode/warui-core/image-editor/geometry';
import type { EditAnnotation } from '@warlockcode/warui-core/image-editor/state';
import {
  createAtCentre,
  getChoices,
  createAnnotation,
  focusObject,
  getMatrix,
  updatePosition,
  applyRemoval,
  updateAnnotation,
  getSelected,
  computeSourcePoint,
  applyAnnotation,
} from './annotate-model.js';
import { measureText } from './annotate-overlay.js';
import type { EditorController } from './editor-controller.js';

const ARROWS: Record<string, Point> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Previews a gesture and records it when the pointer lifts. */
function handleGesture(
  editor: EditorController,
  event: PointerEvent,
  shape: (dx: number, dy: number, at: Point) => EditAnnotation,
): void {
  let last: EditAnnotation | undefined;
  editor.stage.drag(
    event,
    (dx, dy, at) => {
      if (!dx && !dy) return;
      last = shape(dx, dy, at);
      editor.preview(applyAnnotation(editor, last));
    },
    (cancelled) => {
      editor.draft = null;
      if (last && !cancelled) updateAnnotation(editor, last);
      else editor.host.requestUpdate();
    },
  );
}

/** The topmost annotation under a point; only the selected one while drawing. */
function resolveHit(
  editor: EditorController,
  point: Point,
): EditAnnotation | undefined {
  const { mode } = getChoices(editor);
  const matrix = getMatrix(editor);
  const tolerance = 8 * editor.stage.unit;
  return [...editor.state.annotations]
    .reverse()
    .filter((a) => mode === 'select' || a.id === editor.selected)
    .find((a) => hitAnnotation(a, point, matrix, tolerance, measureText));
}

function createMover(editor: EditorController, a: EditAnnotation) {
  const origin = computeSourcePoint(editor, [0, 0]);
  return (dx: number, dy: number) => {
    const [x, y] = computeSourcePoint(editor, [dx, dy]);
    return moveAnnotation(a, x - origin[0], y - origin[1]);
  };
}

/** Draws a new shape from where the press was. */
function handleDraw(
  editor: EditorController,
  event: PointerEvent,
  start: Point,
): boolean {
  const { mode } = getChoices(editor);
  if (mode === 'select') return false;
  const from = computeSourcePoint(editor, start);
  if (mode === 'text') {
    // Or the press would take the focus back from the text field.
    event.preventDefault();
    const added = createAnnotation(editor, mode, from, from);
    editor.selected = added.id;
    updateAnnotation(editor, added);
    void focusText(editor);
    return true;
  }
  const added = createAnnotation(editor, mode, from, from);
  editor.selected = added.id;
  const points: [number, number][] = [from];
  handleGesture(editor, event, (_dx, _dy, at) => {
    const to = computeSourcePoint(editor, at);
    if (mode !== 'freehand') return { ...added, x2: to[0], y2: to[1] };
    points.push(to);
    return { ...added, points: [...points] };
  });
  return true;
}

async function focusText(editor: EditorController): Promise<void> {
  await editor.host.updateComplete;
  const field = editor.host.renderRoot.querySelector('textarea');
  field?.focus();
  field?.select();
}

/** Draws, selects or drags on a press. */
export function handleAnnotatePointer(
  editor: EditorController,
  event: PointerEvent,
): boolean {
  const target = event.composedPath()[0] as HTMLElement;
  const selected = getSelected(editor);
  const handle = target.dataset?.handle;
  if (handle !== undefined && selected) {
    target.focus({ preventScroll: true });
    handleGesture(editor, event, (_dx, _dy, at) =>
      dragAnnotationHandle(
        selected,
        Number(handle),
        computeSourcePoint(editor, at),
      ),
    );
    return true;
  }
  const start = editor.stage.framePoint(event);
  const hit = resolveHit(editor, start);
  if (hit) {
    editor.selected = hit.id;
    editor.host.requestUpdate();
    void focusObject(editor, hit.id);
    handleGesture(editor, event, createMover(editor, hit));
    return true;
  }
  if (handleDraw(editor, event, start)) return true;
  editor.selected = null;
  editor.host.requestUpdate();
  return false;
}

/** Enter starts and ends a freehand stroke that the arrows draw. */
function handlePenKey(editor: EditorController, event: KeyboardEvent): boolean {
  const choice = getChoices(editor);
  const onObject = (event.composedPath()[0] as HTMLElement).dataset?.object;
  if (!choice.pen) {
    if (event.key !== 'Enter' || choice.mode === 'select' || onObject)
      return false;
    if (choice.mode !== 'freehand') {
      createAtCentre(editor);
      return true;
    }
    const view = editor.stage.view;
    choice.pen = [view.x + view.width / 2, view.y + view.height / 2];
    editor.selected = null;
    editor.announce('imageEditorPenStart');
    return true;
  }
  const arrow = ARROWS[event.key];
  if (arrow) {
    const step = editor.stage.unit * (event.shiftKey ? 50 : 10);
    const from = computeSourcePoint(editor, choice.pen);
    choice.pen = [
      choice.pen[0] + arrow[0] * step,
      choice.pen[1] + arrow[1] * step,
    ];
    updatePen(editor, from, computeSourcePoint(editor, choice.pen));
    return true;
  }
  if (event.key !== 'Enter' && event.key !== 'Escape') return false;
  closePen(editor, event.key === 'Enter');
  return true;
}

function updatePen(editor: EditorController, from: Point, to: Point): void {
  const stroke =
    editor.draft?.annotations.at(-1) ??
    createAnnotation(editor, 'freehand', from, from);
  editor.preview(
    applyAnnotation(editor, {
      ...stroke,
      points: [...(stroke.points ?? [from]), to],
    }),
  );
}

function closePen(editor: EditorController, keep: boolean): void {
  getChoices(editor).pen = null;
  const stroke = editor.draft?.annotations.at(-1);
  editor.draft = null;
  if (!stroke || !keep) return editor.host.requestUpdate();
  editor.selected = stroke.id;
  updateAnnotation(editor, stroke);
  void focusObject(editor, stroke.id);
}

/** Arrows on a handle drag it. */
function handleKey(
  editor: EditorController,
  a: EditAnnotation,
  index: number,
  [dx, dy]: Point,
): void {
  const matrix = getMatrix(editor);
  const [x, y] = apply(matrix, handlePoints(a)[index]!);
  const to = computeSourcePoint(editor, [x + dx, y + dy]);
  updateAnnotation(
    editor,
    dragAnnotationHandle(a, index, to),
    `handle-${a.id}-${index}`,
  );
}

/** Handles the keys of the annotation tool. */
export function handleAnnotateKey(
  editor: EditorController,
  event: KeyboardEvent,
): boolean {
  if (handlePenKey(editor, event)) return true;
  const selected = getSelected(editor);
  if (!selected) return false;
  if (event.key === 'Delete' || event.key === 'Backspace') {
    applyRemoval(editor);
    return true;
  }
  if (event.key === 'Escape') {
    editor.selected = null;
    editor.host.requestUpdate();
    editor.host.renderRoot.querySelector<HTMLElement>('.stage')?.focus();
    return true;
  }
  const arrow = ARROWS[event.key];
  if (!arrow) return false;
  const step = editor.stage.unit * (event.shiftKey ? 20 : 2);
  const move: Point = [arrow[0] * step, arrow[1] * step];
  const handle = (event.composedPath()[0] as HTMLElement).dataset.handle;
  if (handle === undefined) updatePosition(editor, selected, ...move);
  else handleKey(editor, selected, Number(handle), move);
  return true;
}
