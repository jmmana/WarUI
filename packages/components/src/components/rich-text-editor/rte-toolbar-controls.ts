import { html, nothing } from 'lit';
import type { RichTextSizeConfig } from './rte-marks.js';
import type { WarRichTextEditorTemplateResult } from './rte-public.js';
import type { ToolbarContext } from './features/toolbar.js';
import { getToolbarLabel, getToolbarText } from './rte-toolbar-labels.js';

/** Renders the font-size preset selector and optional custom-size input. */
export function renderSizeControls(c: ToolbarContext, sc: RichTextSizeConfig, st: { current: string; mixed: boolean; has: boolean }, allowCustom: boolean, editable: boolean): WarRichTextEditorTemplateResult {
  return html`
    <select
      part="toolbar-select"
      data-command="fontSize"
      aria-label=${getToolbarLabel(c.host, 'fontSize')}
      data-current=${st.current || nothing}
      ?disabled=${!editable}
      @change=${(e: Event) => {
        const v = (e.target as HTMLSelectElement).value;
        if (v !== '__mixed') c.applySize(v);
        c.focus();
      }}
    >
      <option value="" ?selected=${!st.has && !st.mixed}>${getToolbarText(c.host, 'rteDefault')}</option>
      ${
        st.mixed
          ? html`<option value="__mixed" selected disabled>${getToolbarText(c.host, 'rteMixed')}</option>`
          : nothing
      }
      ${[...sc.presets]
        .sort((a, b) => a - b)
        .map((p) => {
          const v = `${p}${sc.unit}`;
          return html`<option
            value=${v}
            ?selected=${!st.mixed && st.current === v}
          >
            ${p}
          </option>`;
        })}
    </select>
    ${
      allowCustom
        ? html`<input
            type="text"
            inputmode="decimal"
            part="toolbar-input"
            data-command="fontSize-custom"
            aria-label=${getToolbarText(c.host, 'rteCustom', { label: getToolbarLabel(c.host, 'fontSize').toLowerCase() })}
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              if (c.applySize(input.value)) input.value = '';
            }}
          />`
        : nothing
    }
  `;
}

/** Renders the optional custom color/value text input next to a mark selector. */
export function renderCustomValueInput(c: ToolbarContext, mark: string, label: string, custom: boolean, editable: boolean) {
  return (
      custom
        ? html`<input
            type="text"
            part="toolbar-input"
            data-command=${`${mark}-custom`}
            aria-label=${getToolbarText(c.host, 'rteCustom', { label: label.toLowerCase() })}
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              if (c.applyValue(mark, input.value)) input.value = '';
            }}
          />`
        : nothing
    );
}
