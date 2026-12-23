import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F, facetId } from './features.js';
import { applyFeatureCall, loadFeatureAnswer } from './data-view-feature-calls.js';
import type { WarDataViewQueryState } from './querystate.js';
import type { WarDataViewTemplateResult } from './types.js';
import { nothing, html } from 'lit';
import type { WarDataViewPresetStorage, WarDataViewPreset } from './presets.js';
import { queryStateChanged } from './data-view-facets-search-layout.js';

/** Executes applyPreset for WarDataView. */
export function applyPreset(host: DataViewHost, id: string): boolean {
  // Until the code arrives, the answer is whether there is such a preset.
  return applyFeatureCall(host, 'presets', () => F.applyPreset?.(host, id), host.getPresets().some((p) => p.id === id));
}
/** Executes renamePreset for WarDataView. */
export function applyPresetRename(
  host: DataViewHost,
  id: string,
  name: string,
): Promise<boolean> {
  return loadFeatureAnswer(host, 'presets', () => F.applyPresetRename?.(host, id, name), false);
}
/** Executes deletePreset for WarDataView. */
export function closePreset(
  host: DataViewHost,
  id: string,
): Promise<boolean> {
  return loadFeatureAnswer(host, 'presets', () => F.closePreset?.(host, id), false);
}
/** Computes presetModified for WarDataView. */
function isPresetModified(host: DataViewHost): boolean {
  return F.isPresetModified?.(host) ?? false;
}
export { isPresetModified as presetModified };
/** Executes presetsTemplate for WarDataView. */
export function presetsTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('presets') as
    WarDataViewTemplateResult | typeof nothing;
}
/** Executes getQueryState for WarDataView. */
export function getQueryState(host: DataViewHost): WarDataViewQueryState {
  return {
    v: 1,
    sort: host.getSort(),
    search: host.searchText,
    scope: host.searchScope,
    facets: host.getFilters(),
    expression: host.getFilterExpression(),
  };
}
/** Executes setQueryState for WarDataView. */
export function setQueryState(
  host: DataViewHost,
  state: WarDataViewQueryState | null,
): void {
  host.restoringState = true;
  const next = state ?? {
    v: 1 as const,
    sort: [],
    search: '',
    scope: '',
    facets: {},
  };
  host.sortDescriptors = next.sort.map((entry) => ({ ...entry }));
  host.searchText = next.search;
  host.searchDraft = next.search;
  host.searchScope = next.scope;
  host.facetState = Object.fromEntries(
    Object.entries(next.facets).filter(([id]) =>
      host.facets.some((f) => facetId(f) === id),
    ),
  );
  host.filterExpression = next.expression;
  host.restoringState = false;
  host.announcement = `${host.getActiveFilters().length} filters applied`;
  queryStateChanged(host);
}
/** Executes chipsTemplate for WarDataView. */
export function chipsTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  const filters = host.getActiveFilters();
  if (!host.showFilterChips && !host.showClearAll) return nothing;
  return html`<div part="chips" role="group" aria-label="Active filters">
    ${
      host.showFilterChips
        ? filters.map(
            (f) =>
              html`<span part="chip" data-kind=${f.kind}
                >${f.label}
                <button
                  type="button"
                  part="chip-remove"
                  aria-label=${`Remove filter ${f.label}`}
                  @click=${() => host.removeFilter(f.id, 'user')}
                >
                  ×
                </button></span
              >`,
          )
        : nothing
    }
    ${
      host.showClearAll
        ? html`<button
            type="button"
            part="clear-all"
            ?disabled=${!filters.length && !host.sortDescriptors.length}
            @click=${() => host.clearAll()}
          >
            Clear all
          </button>`
        : nothing
    }
  </div>`;
}
/** The storage of the presets: the app's, or the browser's once its code is there. */
export function loadPresetsAdapter(host: DataViewHost): Promise<WarDataViewPresetStorage> {
  return loadFeatureAnswer(host, 'presets', () => F.loadPresetsAdapter?.(host), host.presetStorage!);
}
/** Executes getPresets for WarDataView. */
export function getPresets(host: DataViewHost): WarDataViewPreset[] {
  return [
    ...host.presets.map((p) => ({ ...p, builtIn: true })),
    ...host.storedPresets,
  ];
}
/** Executes loadPresets for WarDataView. */
export function loadPresets(host: DataViewHost): Promise<void> {
  return loadFeatureAnswer(host, 'presets', () => F.loadPresets?.(host), undefined);
}
/** Executes savePreset for WarDataView. */
export function setPreset(
  host: DataViewHost,
  name: string,
  overwrite = false,
): Promise<WarDataViewPreset | null> {
  return loadFeatureAnswer(host, 'presets', () => F.setPreset?.(host, name, overwrite), null);
}
