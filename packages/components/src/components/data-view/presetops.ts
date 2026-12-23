/** Applying and storing presets of the data view; travels with the preset controls. */
import type { DataViewHost } from './data-view-host.js';
import { localPresetStorage, scopedState } from './presets.js';
import type { WarDataViewPresetStorage, WarDataViewPreset } from './presets.js';

/** Applies the scoped state of one preset in one change. */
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
/** Renames a stored preset; a duplicate name is rejected. */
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
/** Deletes a stored preset. */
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
/** True when the view differs from the applied preset. */
export function isPresetModified(host: DataViewHost): boolean {
  const preset = host.getPresets().find((p) => p.id === host.activePresetId);
  if (!preset) return false;
  return (
    JSON.stringify(
      scopedState(
        host.getQueryState(),
        host.presetScope,
      ),
    ) !==
    JSON.stringify(
      scopedState(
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
/** The app's preset storage, or the browser's. */
export function loadPresetsAdapter(host: DataViewHost): Promise<WarDataViewPresetStorage> {
  return Promise.resolve((host.presetStorage ??= localPresetStorage()));
}
/** Reads the stored presets; an adapter error becomes a message. */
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
/** Saves the current view as a named preset. */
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
  const preset: WarDataViewPreset = {
    id:
      existing?.id ??
      `preset-${Date.now().toString(36)}-${host.storedPresets.length}`,
    name: clean,
    v: 1,
    state: scopedState(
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
