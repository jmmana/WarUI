import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F, facetId } from './features.js';
import { loadFeature } from '../../base/features.js';
import type { WarDataViewQueryState } from './querystate.js';
import type { WarDataViewTemplateResult } from './types.js';
import { nothing, html } from 'lit';
import type { WarDataViewPresetStorage, WarDataViewPreset } from './presets.js';
import { queryStateChanged } from './data-view-facets-search-layout.js';

/** Executes applyPreset for WarDataView. */
export function applyPreset(host: DataViewHost, id: string): boolean {
  const preset = host.getPresets().find((p) => p.id === id);
  if (!preset) return false;
  const current = host.getQueryState();
  const next = { ...current };
  for (const scope of host.presetScope) {
    if (scope === 'sort')
      next.sort = (preset.state.sort ?? []).filter(
        (s) =>
          !host.sortOptions.length ||
          host.sortOptions.some((o) => o.field === s.field),
      );
    if (scope === 'search') {
      next.search = preset.state.search ?? '';
      next.scope = preset.state.scope ?? '';
    }
    if (scope === 'facets') next.facets = preset.state.facets ?? {};
    if (scope === 'expression') next.expression = preset.state.expression;
  }
  host.setQueryState(next);
  host.activePresetId = id;
  host.onPresetChange?.({ action: 'apply', preset });
  host.emit('preset-change', { action: 'apply', preset });
  return true;
}
/** Executes renamePreset for WarDataView. */
export async function applyPresetRename(
  host: DataViewHost,
  id: string,
  name: string,
): Promise<boolean> {
  const preset = host.storedPresets.find((p) => p.id === id);
  if (
    !preset ||
    !name.trim() ||
    host.getPresets().some((p) => p.name === name.trim())
  )
    return false;
  const next = { ...preset, name: name.trim() };
  try {
    await (await loadPresetsAdapter(host)).save(next);
  } catch (error) {
    host.presetError =
      error instanceof Error ? error.message : 'Could not rename preset';
    return false;
  }
  host.storedPresets = host.storedPresets.map((p) => (p.id === id ? next : p));
  host.onPresetChange?.({ action: 'rename', preset: next });
  return true;
}
/** Executes deletePreset for WarDataView. */
export async function closePreset(
  host: DataViewHost,
  id: string,
): Promise<boolean> {
  const preset = host.storedPresets.find((p) => p.id === id);
  if (!preset) return false;
  try {
    await (await loadPresetsAdapter(host)).remove(id);
  } catch (error) {
    host.presetError =
      error instanceof Error ? error.message : 'Could not delete preset';
    return false;
  }
  host.storedPresets = host.storedPresets.filter((p) => p.id !== id);
  if (host.activePresetId === id) host.activePresetId = '';
  host.onPresetChange?.({ action: 'delete', preset });
  return true;
}
/** Computes presetModified for WarDataView. */
export function presetModified(host: DataViewHost): boolean {
  const preset = host.getPresets().find((p) => p.id === host.activePresetId);
  if (!preset) return false;
  return (
    JSON.stringify(
      (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
        host.getQueryState(),
        host.presetScope,
      ),
    ) !==
    JSON.stringify(
      (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
        {
          v: 1,
          sort: [],
          search: '',
          scope: '',
          facets: {},
          ...preset.state,
        },
        host.presetScope,
      ),
    )
  );
}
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
export async function loadPresetsAdapter(host: DataViewHost): Promise<WarDataViewPresetStorage> {
  if (!F.localPresetStorage) await loadFeature(host, 'presets');
  return (host.presetStorage ??= F.localPresetStorage!());
}
/** Executes getPresets for WarDataView. */
export function getPresets(host: DataViewHost): WarDataViewPreset[] {
  return [
    ...host.presets.map((p) => ({ ...p, builtIn: true })),
    ...host.storedPresets,
  ];
}
/** Executes loadPresets for WarDataView. */
export async function loadPresets(host: DataViewHost): Promise<void> {
  try {
    host.storedPresets = await (await loadPresetsAdapter(host)).list();
    host.presetError = '';
  } catch (error) {
    host.presetError =
      error instanceof Error ? error.message : 'Presets unavailable';
  }
  host.requestUpdate();
}
/** Executes savePreset for WarDataView. */
export async function setPreset(
  host: DataViewHost,
  name: string,
  overwrite = false,
): Promise<WarDataViewPreset | null> {
  const clean = name.trim();
  const existing = host.getPresets().find((p) => p.name === clean);
  if (!clean || existing?.builtIn || (existing && !overwrite)) {
    host.presetError = existing
      ? 'A preset with that name exists'
      : 'Name is required';
    return null;
  }
  await loadFeature(host, 'presets');
  const preset: WarDataViewPreset = {
    id:
      existing?.id ??
      `preset-${Date.now().toString(36)}-${host.storedPresets.length}`,
    name: clean,
    v: 1,
    state: (F.scopedState ?? ((s: WarDataViewQueryState) => s))(
      host.getQueryState(),
      host.presetScope,
    ),
  };
  try {
    await (await loadPresetsAdapter(host)).save(preset);
  } catch (error) {
    host.presetError =
      error instanceof Error ? error.message : 'Could not save preset';
    return null;
  }
  host.storedPresets = [
    ...host.storedPresets.filter((p) => p.id !== preset.id),
    preset,
  ];
  host.activePresetId = preset.id;
  host.presetError = '';
  host.onPresetChange?.({ action: 'save', preset });
  host.emit('preset-change', { action: 'save', preset });
  return preset;
}
