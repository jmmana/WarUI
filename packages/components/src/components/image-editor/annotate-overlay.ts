/** Outlines and handles of the annotations, over the picture. */
import { css, html, nothing, type TemplateResult } from 'lit';
import {
  annotationBounds,
  handlePoints,
  type TextMeasure,
} from '@warlockcode/warui-core/image-editor/annotations';
import { apply } from '@warlockcode/warui-core/image-editor/geometry';
import type { EditAnnotation } from '@warlockcode/warui-core/image-editor/state';
import { getMatrix, getAnnotationName } from './annotate-model.js';
import type { EditorController } from './editor-controller.js';
import {
  getContext2d,
  createCanvas,
  FONT,
  type AnyCanvas,
} from './image-render.js';

export const annotateStyles = css`
  .object {
    position: absolute;
    box-sizing: border-box;
    min-inline-size: 2px;
    min-block-size: 2px;
    pointer-events: none;
  }
  .object[aria-current='true'] {
    border: 1px dashed var(--war-image-editor-accent, var(--war-color-primary));
    outline: 1px dashed var(--war-color-surface);
  }
  textarea {
    min-inline-size: 12rem;
  }
`;

let scratch: AnyCanvas | undefined;

/** Measures text as the renderer draws it. */
export const measureText: TextMeasure = (a) => {
  scratch ??= createCanvas(1, 1);
  const context = getContext2d(scratch);
  const size = a.fontSize ?? 32;
  context.font = `600 ${size}px ${FONT}`;
  const lines = (a.text ?? '').split('\n');
  return {
    width: Math.max(...lines.map((l) => context.measureText(l).width), size),
    height: lines.length * size * 1.2,
  };
};

function renderHandles(
  editor: EditorController,
  a: EditAnnotation,
  name: string,
): TemplateResult[] {
  const matrix = getMatrix(editor);
  const view = editor.stage.view;
  return handlePoints(a).map((point, i) => {
    const [x, y] = apply(matrix, point);
    return html`<button
      type="button"
      part="handle"
      data-handle=${i}
      style="left:${((x - view.x) / view.width) * 100}%;top:${
        ((y - view.y) / view.height) * 100
      }%"
      aria-label=${editor.text('imageEditorPoint', {
        name,
        point: i + 1,
      })}
    ></button>`;
  });
}

/** Renders the outlines and handles. */
export function renderAnnotateOverlay(
  editor: EditorController,
): TemplateResult {
  const matrix = getMatrix(editor);
  const view = editor.stage.view;
  const percent = (value: number, total: number) => (value / total) * 100;
  return html`${editor.current.annotations.map((a) => {
    const box = annotationBounds(a, matrix, measureText);
    const name = getAnnotationName(editor, a);
    const active = a.id === editor.selected;
    return html`<div
        class="object"
        part="object"
        role="group"
        tabindex="0"
        data-object=${a.id}
        aria-current=${active ? 'true' : nothing}
        aria-label=${name}
        aria-description=${editor.text('imageEditorKeys')}
        style="left:${percent(box.x - view.x, view.width)}%;top:${percent(
          box.y - view.y,
          view.height,
        )}%;width:${percent(box.width, view.width)}%;height:${percent(
          box.height,
          view.height,
        )}%"
        @focus=${() => {
          if (editor.selected === a.id) return;
          editor.selected = a.id;
          editor.host.requestUpdate();
        }}
      ></div>
      ${active ? renderHandles(editor, a, name) : nothing}`;
  })}`;
}
