/** Controls of the annotation tool. */
import { html, nothing, type TemplateResult } from 'lit';
import type { EditAnnotation } from '@warlockcode/warui-core/image-editor/state';
import '../color-picker/war-color-picker.js';
import '../color-picker/war-color-picker-popover.js';
import {
  addAtCentre,
  choicesOf,
  colorFor,
  longSide,
  MODES,
  modeText,
  removeSelected,
  saveAnnotation,
  selectedOf,
  type Mode,
} from './annotate-model.js';
import type { EditorController } from './editor-controller.js';

const value = (event: Event) =>
  (event.target as HTMLInputElement | HTMLTextAreaElement).value;

function modes(editor: EditorController): TemplateResult {
  const choice = choicesOf(editor);
  const pick = (mode: Mode) => {
    choice.mode = mode;
    choice.pen = null;
    editor.selected = null;
    editor.host.requestUpdate();
  };
  return html`<div
    class="row"
    role="group"
    aria-label=${editor.text('imageEditorAnnotate')}
  >
    ${MODES.map(
      (mode) =>
        html`<button
          type="button"
          data-mode=${mode}
          aria-pressed=${choice.mode === mode}
          @click=${() => pick(mode)}
        >
          ${editor.text(modeText(mode))}
        </button>`,
    )}
  </div>`;
}

function colorField(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult | typeof nothing {
  const choice = choicesOf(editor);
  const type = target?.type ?? (choice.mode as EditAnnotation['type']);
  if (choice.mode === 'select' && !target) return nothing;
  const change = (event: Event) => {
    const color = (event as CustomEvent<{ value: string }>).detail?.value;
    if (!/^#[\da-f]{6}/i.test(color ?? '')) return;
    choice.colors[type] = color;
    if (target) saveAnnotation(editor, { ...target, color }, 'color');
    else editor.host.requestUpdate();
  };
  // The picker's events are its own business: they stay inside the editor.
  const stop = (event: Event) => event.stopPropagation();
  return html`<span
    class="color"
    @war-value-change=${stop}
    @war-value-input=${stop}
    @war-open-change=${stop}
  >
    <war-color-picker
      lang=${editor.locale}
      display-mode="popover"
      label=${editor.text('imageEditorColor')}
      .value=${target?.color ?? colorFor(choice, type)}
      @valueChange=${change}
    ></war-color-picker>
  </span>`;
}

/** Thickness or text size, as thousandths of the long side of the image. */
function sizeField(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult {
  const choice = choicesOf(editor);
  const isText = (target?.type ?? choice.mode) === 'text';
  const unit = longSide(editor) / 1000;
  const current = target
    ? Math.round(((isText ? target.fontSize! : target.width) / unit) * 10) / 10
    : isText
      ? choice.textSize
      : choice.thickness;
  return html`<label
    >${editor.text(isText ? 'imageEditorFontSize' : 'imageEditorThickness')}<input
      type="range"
      min=${isText ? 10 : 1}
      max=${isText ? 200 : 40}
      .value=${String(current)}
      @input=${(event: Event) => {
        const next = Number(value(event));
        if (isText) choice.textSize = next;
        else choice.thickness = next;
        if (!target) return editor.host.requestUpdate();
        const size = Math.max(1, Math.round(next * unit));
        const patch = isText ? { fontSize: size } : { width: size };
        saveAnnotation(editor, { ...target, ...patch }, `size-${target.id}`);
      }}
  /></label>`;
}

function redaction(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult {
  const choice = choicesOf(editor);
  const current = target?.mode ?? choice.redaction;
  return html`<label
    >${editor.text('imageEditorRedactMode')}<select
      @change=${(event: Event) => {
        choice.redaction = value(event) as 'solid' | 'pixelate';
        if (target)
          saveAnnotation(editor, { ...target, mode: choice.redaction });
        else editor.host.requestUpdate();
      }}
    >
      <option value="solid" ?selected=${current === 'solid'}>
        ${editor.text('imageEditorSolid')}
      </option>
      <option value="pixelate" ?selected=${current === 'pixelate'}>
        ${editor.text('imageEditorPixelate')}
      </option>
    </select></label
  >`;
}

function textField(
  editor: EditorController,
  target: EditAnnotation,
): TemplateResult {
  return html`<label
    >${editor.text('imageEditorTextValue')}<textarea
      rows="2"
      maxlength="2000"
      .value=${target.text ?? ''}
      @input=${(event: Event) =>
        saveAnnotation(
          editor,
          { ...target, text: value(event) },
          `text-${target.id}`,
        )}
    ></textarea>
  </label>`;
}

export function annotatePanel(editor: EditorController): TemplateResult {
  const choice = choicesOf(editor);
  const target = selectedOf(editor);
  const type = target?.type ?? choice.mode;
  return html`${modes(editor)}
  ${
    choice.mode !== 'select'
      ? html`<button
          type="button"
          class="add"
          @click=${() => addAtCentre(editor)}
        >
          ${editor.text('imageEditorAdd', {
            name: editor.text(modeText(choice.mode)),
          })}
        </button>`
      : nothing
  }
  ${
    type === 'redact' && target?.mode === 'pixelate'
      ? nothing
      : colorField(editor, target)
  }
  ${type === 'redact' ? redaction(editor, target) : nothing}
  ${
    type === 'redact' || type === 'highlight' || type === 'select'
      ? nothing
      : sizeField(editor, target)
  }
  ${target?.type === 'text' ? textField(editor, target) : nothing}
  ${
    target
      ? html`<button type="button" @click=${() => removeSelected(editor)}>
          ${editor.text('imageEditorDelete')}
        </button>`
      : nothing
  }`;
}
