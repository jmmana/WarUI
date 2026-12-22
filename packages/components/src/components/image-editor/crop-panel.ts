/** Controls of the crop tool: ratio, turns, flips, straighten and sizes. */
import { html, type TemplateResult } from 'lit';
import {
  clampRect,
  flipState,
  turnState,
} from '@warlockcode/warui-core/image-editor/geometry';
import type {
  EditRect,
  ImageEditState,
} from '@warlockcode/warui-core/image-editor/state';
import { getCropFrame } from './crop-overlay.js';
import type { EditorController } from './editor-controller.js';

const getFieldValue = (event: Event) =>
  (event.target as HTMLInputElement).value;

/** A labelled whole number. */
function renderNumberField(
  label: string,
  current: number,
  change: (next: number) => void,
): TemplateResult {
  return html`<label
    >${label}<input
      type="number"
      min="0"
      step="1"
      .value=${String(current)}
      @change=${(event: Event) => {
        const next = Math.round(Number(getFieldValue(event)));
        if (Number.isFinite(next)) change(next);
      }}
  /></label>`;
}

function renderCropFields(editor: EditorController): TemplateResult {
  const region = editor.region;
  const set = (patch: Partial<EditRect>) => {
    const crop = clampRect({ ...region, ...patch }, getCropFrame(editor));
    editor.commit({ ...editor.state, crop }, 'Crop');
  };
  const field = (key: keyof EditRect, label: string) =>
    renderNumberField(editor.text(label), region[key], (n) =>
      set({ [key]: n }),
    );
  return html`<div
    class="row"
    role="group"
    aria-label=${editor.text('imageEditorCropValues')}
  >
    ${field('x', 'imageEditorLeft')} ${field('y', 'imageEditorTop')}
    ${field('width', 'imageEditorWidth')}
    ${field('height', 'imageEditorHeight')}
  </div>`;
}

/** Whether the next size edit keeps the ratio, per editor. */
const unlocked = new WeakSet<EditorController>();

function renderSizeFields(editor: EditorController): TemplateResult {
  const region = editor.region;
  const size = editor.state.resize ?? region;
  const set = (side: 'width' | 'height', next: number) => {
    if (next < 1) return;
    const scale = next / size[side];
    const resize = unlocked.has(editor)
      ? { width: size.width, height: size.height, [side]: next }
      : {
          width: Math.max(1, Math.round(size.width * scale)),
          height: Math.max(1, Math.round(size.height * scale)),
        };
    editor.commit({ ...editor.state, resize }, 'Resize');
  };
  return html`<div
    class="row"
    role="group"
    aria-label=${editor.text('imageEditorResize')}
  >
    ${renderNumberField(editor.text('imageEditorOutputWidth'), size.width, (n) =>
      set('width', n),
    )}
    ${renderNumberField(editor.text('imageEditorOutputHeight'), size.height, (n) =>
      set('height', n),
    )}
    <label class="check"
      ><input
        type="checkbox"
        .checked=${!unlocked.has(editor)}
        @change=${(event: Event) =>
          (event.target as HTMLInputElement).checked
            ? unlocked.delete(editor)
            : unlocked.add(editor)}
      />${editor.text('imageEditorLockRatio')}</label
    >
    <button
      type="button"
      ?disabled=${!editor.state.resize}
      @click=${() => editor.commit({ ...editor.state, resize: null }, 'Resize')}
    >
      ${editor.text('imageEditorOriginalSize')}
    </button>
  </div>`;
}

function renderTurns(editor: EditorController): TemplateResult {
  const button = (
    label: string,
    change: 'Rotate' | 'Flip',
    next: () => ImageEditState,
  ) =>
    html`<button type="button" @click=${() => editor.commit(next(), change)}>
      ${editor.text(label)}
    </button>`;
  const image = editor.image!;
  return html`<div class="row">
    ${button('imageEditorRotateLeft', 'Rotate', () =>
      turnState(editor.state, image, -1),
    )}
    ${button('imageEditorRotateRight', 'Rotate', () =>
      turnState(editor.state, image, 1),
    )}
    ${button('imageEditorFlipH', 'Flip', () =>
      flipState(editor.state, image, 'x'),
    )}
    ${button('imageEditorFlipV', 'Flip', () =>
      flipState(editor.state, image, 'y'),
    )}
  </div>`;
}

function getRatioName(editor: EditorController, ratio: string): string {
  if (ratio === 'free') return editor.text('imageEditorRatioFree');
  if (ratio === 'original') return editor.text('imageEditorRatioOriginal');
  return ratio;
}

/** Renders the controls of the tool. */
export function renderCropPanel(editor: EditorController): TemplateResult {
  const { host } = editor;
  const straighten = editor.current.straighten;
  return html`<label
      >${editor.text('imageEditorRatio')}<select
        @change=${(event: Event) => (host.aspect = getFieldValue(event))}
      >
        ${host.aspects.map(
          (ratio) =>
            html`<option value=${ratio} ?selected=${ratio === host.aspect}>
              ${getRatioName(editor, ratio)}
            </option>`,
        )}
      </select></label
    >
    ${renderTurns(editor)}
    <label
      >${editor.text('imageEditorStraighten')}: ${straighten}°<input
        type="range"
        min="-45"
        max="45"
        step="0.5"
        .value=${String(straighten)}
        @input=${(event: Event) =>
          editor.commit(
            { ...editor.state, straighten: Number(getFieldValue(event)) },
            'Rotate',
            'straighten',
          )}
    /></label>
    ${renderCropFields(editor)} ${renderSizeFields(editor)}`;
}
