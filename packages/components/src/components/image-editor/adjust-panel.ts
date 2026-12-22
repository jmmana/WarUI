/** Sliders for light and colour, and the presets. */
import { html, type TemplateResult } from 'lit';
import {
  ADJUST_PRESETS,
  ADJUST_RANGES,
  neutralAdjustments,
  type EditAdjustments,
} from '@warlockcode/warui-core/image-editor/state';
import type { EditorController } from './editor-controller.js';

const formatCapital = (word: string) => word[0]!.toUpperCase() + word.slice(1);

function set(
  editor: EditorController,
  adjust: EditAdjustments,
  mergeKey?: string,
): void {
  editor.commit({ ...editor.state, adjust }, 'Adjust', mergeKey);
}

function renderPresets(editor: EditorController): TemplateResult {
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
        ${editor.text(`imageEditorPreset${formatCapital(name)}`)}
      </button>`;
    })}
  </div>`;
}

function renderSlider(
  editor: EditorController,
  key: keyof EditAdjustments,
): TemplateResult {
  const [min, max] = ADJUST_RANGES[key];
  const current = editor.current.adjust[key];
  const name = editor.text(`imageEditor${formatCapital(key)}`);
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

/** Renders the presets and sliders. */
export function renderAdjustPanel(editor: EditorController): TemplateResult {
  const keys = Object.keys(ADJUST_RANGES) as (keyof EditAdjustments)[];
  return html`${renderPresets(editor)}
  ${keys.map((key) => renderSlider(editor, key))}`;
}
