/** Choices of the annotation tool, and changes to the list of annotations. */
import {
  apply,
  invert,
  sourceMatrix,
  type Point,
} from '@warlockcode/warui-core/image-editor/geometry';
import { moveAnnotation } from '@warlockcode/warui-core/image-editor/annotations';
import {
  ANNOTATION_COLORS,
  type AnnotationType,
  type EditAnnotation,
} from '@warlockcode/warui-core/image-editor/state';
import type { EditorController } from './editor-controller.js';

export type Mode = AnnotationType | 'select';

export interface Choices {
  mode: Mode;
  colors: Partial<Record<AnnotationType, string>>;
  /** Thickness and text size, in thousandths of the long side. */
  thickness: number;
  textSize: number;
  redaction: 'solid' | 'pixelate';
  /** Where the keyboard pen is, while drawing with the arrows. */
  pen: Point | null;
}

export const MODES: readonly Mode[] = [
  'select',
  'redact',
  'text',
  'arrow',
  'line',
  'rect',
  'ellipse',
  'freehand',
  'highlight',
];

const DEFAULT_COLORS: Partial<Record<AnnotationType, string>> = {
  redact: ANNOTATION_COLORS.redact,
  highlight: ANNOTATION_COLORS.highlight,
};

const choices = new WeakMap<EditorController, Choices>();

/** The tool choices of one editor. */
export function getChoices(editor: EditorController): Choices {
  let found = choices.get(editor);
  if (!found)
    choices.set(
      editor,
      (found = {
        mode: 'select',
        colors: {},
        thickness: 6,
        textSize: 40,
        redaction: 'solid',
        pen: null,
      }),
    );
  return found;
}

/** The message key of a mode. */
export const getModeText = (mode: Mode) =>
  `imageEditor${mode[0]!.toUpperCase()}${mode.slice(1)}`;

/** The colour chosen for a type. */
export const getColor = (choice: Choices, type: AnnotationType) =>
  choice.colors[type] ?? DEFAULT_COLORS[type] ?? ANNOTATION_COLORS.stroke;

/** The longest side of the image. */
export const getLongSide = (editor: EditorController) =>
  Math.max(editor.image!.width, editor.image!.height);

/** The selected annotation, if any. */
export const getSelected = (editor: EditorController) =>
  editor.current.annotations.find((a) => a.id === editor.selected);

/** Matrix from source to frame pixels, for the state on screen. */
export const getMatrix = (editor: EditorController) =>
  sourceMatrix(editor.image!, editor.current);

/** The source point of a frame point. */
export const computeSourcePoint = (editor: EditorController, point: Point) =>
  apply(invert(getMatrix(editor)), point);

/** A new annotation between two source points, with the current choices. */
export function createAnnotation(
  editor: EditorController,
  type: AnnotationType,
  from: Point,
  to: Point,
): EditAnnotation {
  const choice = getChoices(editor);
  const unit = getLongSide(editor) / 1000;
  const taken = new Set(editor.state.annotations.map((a) => a.id));
  let n = taken.size + 1;
  while (taken.has(`a${n}`)) n++;
  return {
    id: `a${n}`,
    type,
    x1: from[0],
    y1: from[1],
    x2: to[0],
    y2: to[1],
    color: getColor(choice, type),
    width: Math.max(1, Math.round(choice.thickness * unit)),
    ...(type === 'freehand' && { points: [from, to] }),
    ...(type === 'text' && {
      text: editor.text('imageEditorTextDefault'),
      fontSize: Math.max(4, Math.round(choice.textSize * unit)),
    }),
    ...(type === 'redact' && { mode: choice.redaction }),
  };
}

/** The state with one annotation added or replaced. */
export function applyAnnotation(
  editor: EditorController,
  annotation: EditAnnotation,
) {
  const list = editor.state.annotations;
  const exists = list.some((a) => a.id === annotation.id);
  return {
    ...editor.state,
    annotations: exists
      ? list.map((a) => (a.id === annotation.id ? annotation : a))
      : [...list, annotation],
  };
}

/** Records an added or changed annotation. */
export function updateAnnotation(
  editor: EditorController,
  annotation: EditAnnotation,
  mergeKey?: string,
): void {
  editor.commit(applyAnnotation(editor, annotation), 'Annotation', mergeKey);
}

/** The spoken name of an annotation, with its number. */
export function getAnnotationName(
  editor: EditorController,
  a: EditAnnotation,
): string {
  const same = editor.current.annotations.filter((b) => b.type === a.type);
  return editor.text('imageEditorObject', {
    name: editor.text(getModeText(a.type)),
    number: same.findIndex((b) => b.id === a.id) + 1,
  });
}

/** Adds a shape of the current kind in the middle of what is seen. */
export function createAtCentre(editor: EditorController): void {
  const { mode } = getChoices(editor);
  if (mode === 'select') return;
  const view = editor.stage.view;
  const at = (fx: number, fy: number) =>
    computeSourcePoint(editor, [
      view.x + view.width * fx,
      view.y + view.height * fy,
    ]);
  const centred = mode === 'text';
  const added = createAnnotation(
    editor,
    mode,
    at(centred ? 0.5 : 0.35, centred ? 0.5 : 0.4),
    at(0.65, 0.6),
  );
  editor.selected = added.id;
  updateAnnotation(editor, added);
  editor.announce('imageEditorAdded', {
    name: getAnnotationName(editor, added),
  });
  void focusObject(editor, added.id);
}

/** Focuses the outline of an annotation once rendered. */
export async function focusObject(
  editor: EditorController,
  id: string,
): Promise<void> {
  await editor.host.updateComplete;
  editor.host.renderRoot
    .querySelector<HTMLElement>(`[data-object="${id}"]`)
    ?.focus({ preventScroll: true });
}

/** Deletes the selected annotation and says so. */
export function applyRemoval(editor: EditorController): void {
  const found = getSelected(editor);
  if (!found) return;
  const name = getAnnotationName(editor, found);
  const annotations = editor.state.annotations.filter((a) => a !== found);
  editor.selected = null;
  editor.commit({ ...editor.state, annotations }, 'Annotation');
  editor.announce('imageEditorDeleted', { name });
  editor.host.renderRoot.querySelector<HTMLElement>('.stage')?.focus();
}

/** Moves the selected annotation by frame pixels. */
export function updatePosition(
  editor: EditorController,
  a: EditAnnotation,
  dx: number,
  dy: number,
): void {
  const back = invert(getMatrix(editor));
  const [x0, y0] = apply(back, [0, 0]);
  const [x1, y1] = apply(back, [dx, dy]);
  updateAnnotation(editor, moveAnnotation(a, x1 - x0, y1 - y0), `move-${a.id}`);
}
