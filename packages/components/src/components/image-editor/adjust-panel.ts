/** Sliders for light and colour, and the presets. */
import { html, type TemplateResult } from 'lit';
import {
  ADJUST_PRESETS,
  ADJUST_RANGES,
  neutralAdjustments,
  type EditAdjustments,
} from '@warlockcode/warui-core/image-editor/state';
import type { EditorController } from './editor-controller.js';

const capital = (word: string) => word[0]!.toUpperCase() + word.slice(1);

function set(
  editor: EditorController,
  adjust: EditAdjustments,
  mergeKey?: string,
): void {
  editor.commit({ ...editor.state, adjust }, 'Adjust', mergeKey);
}

function presets(editor: EditorController): TemplateResult {
  const current = JSON.stringify(editor.current.adjust);
  return html`<div
    class="row"
    role="group"
    aria-label=${editor.text('imageEditorPresets')}
  >
    ${Object.entries(ADJUST_PRESETS).map(([name, values]) => {
      const adjust = { ...neutralAdjustments(), ...values };
      return html`<button
        type="button"
        aria-pressed=${JSON.stringify(adjust) === current}
        @click=${() => set(editor, adjust)}
      >
        ${editor.text(`imageEditorPreset${capital(name)}`)}
      </button>`;
    })}
  </div>`;
}

function slider(
  editor: EditorController,
  key: keyof EditAdjustments,
): TemplateResult {
  const [min, max] = ADJUST_RANGES[key];
  const current = editor.current.adjust[key];
  const name = editor.text(`imageEditor${capital(key)}`);
  return html`<div class="row">
    <label
      >${name}: ${current}<input
        type="range"
        min=${min}
        max=${max}
        step="1"
        data-adjust=${key}
        .value=${String(current)}
        @input=${(event: Event) => {
          const next = Number((event.target as HTMLInputElement).value);
          set(editor, { ...editor.state.adjust, [key]: next }, `adjust-${key}`);
        }}
    /></label>
    <button
      type="button"
      aria-label=${editor.text('imageEditorResetOne', { name })}
      ?disabled=${!current}
      @click=${() => set(editor, { ...editor.state.adjust, [key]: 0 })}
    >
      ↺
    </button>
  </div>`;
}

export function adjustPanel(editor: EditorController): TemplateResult {
  const keys = Object.keys(ADJUST_RANGES) as (keyof EditAdjustments)[];
  return html`${presets(editor)} ${keys.map((key) => slider(editor, key))}`;
}
