/** Controls of the export, and the export itself. */
import { html, nothing, type TemplateResult } from 'lit';
import {
  cropRegion,
  fitSize,
} from '@warlockcode/warui-core/image-editor/geometry';
import type { EditorController } from './editor-controller.js';
import { handleExport } from './export-run.js';
import type {
  WarImageEditorExportDetail,
  WarImageEditorExportOptions,
} from './image-editor-types.js';

interface Form {
  options: WarImageEditorExportOptions;
  busy: boolean;
  done: string;
}

const forms = new WeakMap<EditorController, Form>();

function getForm(editor: EditorController): Form {
  let form = forms.get(editor);
  if (!form)
    forms.set(
      editor,
      (form = {
        options: { type: 'image/jpeg', quality: 0.9 },
        busy: false,
        done: '',
      }),
    );
  return form;
}

/** Renders the edits at full size and emits `war-export`. */
export async function handleExportImage(
  editor: EditorController,
  options: WarImageEditorExportOptions,
): Promise<WarImageEditorExportDetail> {
  const { image } = editor;
  const started = performance.now();
  try {
    if (!image) throw new Error(editor.text('imageEditorEmpty'));
    const { blob, width, height, worker } = await handleExport(image.image, {
      size: { width: image.width, height: image.height },
      state: structuredClone(editor.state),
      options,
      maxPixels: editor.host.maxPixels,
    });
    const duration = Math.round(performance.now() - started);
    const detail = { blob, width, height, duration, worker };
    editor.emit('war-export', detail);
    editor.announce('imageEditorExported', {
      width,
      height,
      size: Math.ceil(blob.size / 1024),
    });
    return detail;
  } catch (error) {
    editor.emit('war-error', {
      code: 'export',
      message: editor.errorText('export'),
    });
    throw error;
  }
}

async function handleRun(editor: EditorController): Promise<void> {
  const form = getForm(editor);
  form.busy = true;
  form.done = '';
  editor.host.requestUpdate();
  try {
    const { width, height, blob } = await handleExportImage(
      editor,
      form.options,
    );
    const size = Math.ceil(blob.size / 1024);
    form.done = editor.text('imageEditorExported', { width, height, size });
  } catch {
    form.done = editor.errorText('export');
  }
  form.busy = false;
  editor.host.requestUpdate();
}

/** A limit; an empty field means none. */
function renderLimit(
  editor: EditorController,
  key: 'maxWidth' | 'maxHeight' | 'maxBytes',
  label: string,
  factor = 1,
): TemplateResult {
  const { options } = getForm(editor);
  const current = options[key];
  return html`<label
    >${editor.text(label)}<input
      type="number"
      min="1"
      data-limit=${key}
      .value=${current ? String(current / factor) : ''}
      @change=${(event: Event) => {
        const next = Number((event.target as HTMLInputElement).value);
        options[key] = next > 0 ? Math.round(next * factor) : undefined;
        editor.host.requestUpdate();
      }}
  /></label>`;
}

function formatFields(editor: EditorController): TemplateResult {
  const { options } = getForm(editor);
  const quality = Math.round((options.quality ?? 0.9) * 100);
  return html`<label
      >${editor.text('imageEditorFormat')}<select
        @change=${(event: Event) => {
          options.type = (event.target as HTMLSelectElement)
            .value as Form['options']['type'];
          editor.host.requestUpdate();
        }}
      >
        ${['image/jpeg', 'image/png', 'image/webp'].map(
          (type) =>
            html`<option value=${type} ?selected=${type === options.type}>
              ${type.slice(6).toUpperCase()}
            </option>`,
        )}
      </select></label
    >
    ${
      options.type === 'image/png'
        ? nothing
        : html`<label
            >${editor.text('imageEditorQuality')}: ${quality}%<input
              type="range"
              min="30"
              max="100"
              .value=${String(quality)}
              @input=${(event: Event) => {
                const next = (event.target as HTMLInputElement).value;
                options.quality = Number(next) / 100;
                editor.host.requestUpdate();
              }}
          /></label>`
    }`;
}

/** Renders the export controls. */
export function renderExportPanel(editor: EditorController): TemplateResult {
  const form = getForm(editor);
  const { options } = form;
  const size = fitSize(
    editor.state.resize ?? cropRegion(editor.image!, editor.state),
    options.maxWidth,
    options.maxHeight,
    editor.host.maxPixels,
  );
  return html`${formatFields(editor)}
    ${renderLimit(editor, 'maxWidth', 'imageEditorMaxWidth')}
    ${renderLimit(editor, 'maxHeight', 'imageEditorMaxHeight')}
    ${renderLimit(editor, 'maxBytes', 'imageEditorMaxKb', 1024)}
    <span>${editor.text('imageEditorOutput', { ...size })}</span>
    <button
      type="button"
      class="run"
      ?disabled=${form.busy}
      @click=${() => handleRun(editor)}
    >
      ${editor.text(form.busy ? 'imageEditorExporting' : 'imageEditorExportRun')}
    </button>
    <span role="status">${form.done}</span>`;
}
