import type { WarDataView } from "../war-data-view.js";
import { html, nothing } from 'lit';
import type { WarDataViewTemplateResult } from '../types.js';
import { localPresetStorage } from '../presets.js';
import { registerDataViewFeatures } from '../features.js';
import { applyPreset, applyPresetRename, closePreset, isPresetModified, loadPresets, loadPresetsAdapter, setPreset } from '../presetops.js';

registerDataViewFeatures({ applyPreset, applyPresetRename, closePreset, isPresetModified, loadPresets, loadPresetsAdapter, setPreset });

// Taking a value by name keeps the module, which registers itself, in a bundle.
export const presetParts = [localPresetStorage] as const;

export function render(host: WarDataView): WarDataViewTemplateResult | typeof nothing {
  const all = host.getPresets();
  if (!all.length && !host.presetStorage) return nothing;
  const active = all.find((p) => p.id === host.activePresetId);
  return html`<div part="presets" role="group" aria-label="Presets">
    <select
      part="preset-select"
      aria-label=${`Presets${host.presetModified ? ', modified' : ''}`}
      @change=${(event: Event) => {
        const id = (event.target as HTMLSelectElement).value;
        if (id) host.applyPreset(id);
      }}
    >
      <option value="">Presets</option>
      ${all.map((p) => html`<option value=${p.id} ?selected=${p.id === host.activePresetId}>${p.name}</option>`)}
    </select>
    ${host.presetModified ? html`<span part="preset-modified">Modified</span>` : nothing}
    ${
      host.presetSaving
        ? html`<input
            part="preset-name"
            aria-label="Preset name"
            @keydown=${(event: KeyboardEvent) => {
              if (event.key === 'Enter') {
                void host.savePreset(
                  (event.target as HTMLInputElement).value,
                ).then((saved) => {
                  if (saved) host.presetSaving = false;
                });
              } else if (event.key === 'Escape') host.presetSaving = false;
            }}
          />`
        : html`<button
            type="button"
            part="preset-save"
            @click=${() => (host.presetSaving = true)}
          >
            Save current view
          </button>`
    }
    ${active && !active.builtIn ? html`<button type="button" part="preset-delete" @click=${() => void host.deletePreset(active.id)}>Delete</button>` : nothing}
    ${host.presetError ? html`<span part="preset-error" role="alert">${host.presetError}</span>` : nothing}
  </div>`;
}
