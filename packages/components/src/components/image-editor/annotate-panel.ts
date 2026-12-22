/** Controls of the annotation tool. */
import { html, nothing, type TemplateResult } from 'lit';
import type { EditAnnotation } from '@warlockcode/warui-core/image-editor/state';
import '../color-picker/war-color-picker.js';
import '../color-picker/war-color-picker-popover.js';
import {
  createAtCentre,
  getChoices,
  getColor,
  getLongSide,
  MODES,
  getModeText,
  applyRemoval,
  updateAnnotation,
  getSelected,
  type Mode,
} from './annotate-model.js';
import type { EditorController } from './editor-controller.js';

const getFieldValue = (event: Event) =>
  (event.target as HTMLInputElement | HTMLTextAreaElement).value;

function renderModes(editor: EditorController): TemplateResult {
  const choice = getChoices(editor);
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
          ${editor.text(getModeText(mode))}
        </button>`,
    )}
  </div>`;
}

function renderColorField(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult | typeof nothing {
  const choice = getChoices(editor);
  const type = target?.type ?? (choice.mode as EditAnnotation['type']);
  if (choice.mode === 'select' && !target) return nothing;
  const change = (event: Event) => {
    const color = (event as CustomEvent<{ value: string }>).detail?.value;
    if (!/^#[\da-f]{6}/i.test(color ?? '')) return;
    choice.colors[type] = color;
    if (target) updateAnnotation(editor, { ...target, color }, 'color');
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
      .value=${target?.color ?? getColor(choice, type)}
      @valueChange=${change}
    ></war-color-picker>
  </span>`;
}

/** Thickness or text size, as thousandths of the long side of the image. */
function renderSizeField(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult {
  const choice = getChoices(editor);
  const isText = (target?.type ?? choice.mode) === 'text';
  const unit = getLongSide(editor) / 1000;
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
        const next = Number(getFieldValue(event));
        if (isText) choice.textSize = next;
        else choice.thickness = next;
        if (!target) return editor.host.requestUpdate();
        const size = Math.max(1, Math.round(next * unit));
        const patch = isText ? { fontSize: size } : { width: size };
        updateAnnotation(editor, { ...target, ...patch }, `size-${target.id}`);
      }}
  /></label>`;
}

function renderRedaction(
  editor: EditorController,
  target: EditAnnotation | undefined,
): TemplateResult {
  const choice = getChoices(editor);
  const current = target?.mode ?? choice.redaction;
  return html`<label
    >${editor.text('imageEditorRedactMode')}<select
      @change=${(event: Event) => {
        choice.redaction = getFieldValue(event) as 'solid' | 'pixelate';
        if (target)
          updateAnnotation(editor, { ...target, mode: choice.redaction });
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

function renderTextField(
  editor: EditorController,
  target: EditAnnotation,
): TemplateResult {
  return html`<label
    >${editor.text('imageEditorTextValue')}<textarea
      rows="2"
      maxlength="2000"
      .value=${target.text ?? ''}
      @input=${(event: Event) =>
        updateAnnotation(
          editor,
          { ...target, text: getFieldValue(event) },
          `text-${target.id}`,
        )}
    ></textarea>
  </label>`;
}

/** Renders the controls of the tool. */
export function renderAnnotatePanel(editor: EditorController): TemplateResult {
  const choice = getChoices(editor);
  const target = getSelected(editor);
  const type = target?.type ?? choice.mode;
  return html`${renderModes(editor)}
  ${
    choice.mode !== 'select'
      ? html`<button
          type="button"
          class="add"
          @click=${() => createAtCentre(editor)}
        >
          ${editor.text('imageEditorAdd', {
            name: editor.text(getModeText(choice.mode)),
          })}
        </button>`
      : nothing
  }
  ${
    type === 'redact' && target?.mode === 'pixelate'
      ? nothing
      : renderColorField(editor, target)
  }
  ${type === 'redact' ? renderRedaction(editor, target) : nothing}
  ${
    type === 'redact' || type === 'highlight' || type === 'select'
      ? nothing
      : renderSizeField(editor, target)
  }
  ${target?.type === 'text' ? renderTextField(editor, target) : nothing}
  ${
    target
      ? html`<button type="button" @click=${() => applyRemoval(editor)}>
          ${editor.text('imageEditorDelete')}
        </button>`
      : nothing
  }`;
}
