import type { MultiBeforeChange, MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getGroupOptionsOf } from './autocomplete-tags-values.js';

/** Creates the model of a multiple selection, wired to the host. */
export function createMultiModel(host: AutocompleteHost): MultiValueModel<unknown> {
  return new MultiValueModel<unknown>({
  defaultValue: host.selection,
  ...(host.maxSelected !== undefined
    ? { maxSelected: host.maxSelected }
    : {}),
  ...(host.minSelected !== undefined
    ? { minSelected: host.minSelected }
    : {}),
  reorderable: host.reorderable,
  serializeMode: host.serializeMode,
  locked: (v: unknown) => host.isTagLocked(v),
  beforeChange: (change: MultiBeforeChange<unknown>) => {
    const hook =
      change.added.length > 0
        ? host.beforeTagAdd
        : change.removed.length > 0
          ? host.beforeTagRemove
          : undefined;
    if (!hook) return;
    const target = change.added[0] ?? change.removed[0];
    return hook(target) === false ? false : undefined;
  },
  onChange: (c: MultiChange<unknown>) => handleMultiChange(host, c),
  onLimitReached: ({ kind, limit }) => host.emit('limit', { kind, limit }),
  });
}

/** Publishes a change of the multiple selection. */
function handleMultiChange(host: AutocompleteHost, c: MultiChange<unknown>): void {
  host.selection = [...c.value];
  for (const a of c.added) host.emit('tag-add', { value: a });
  for (const r of c.removed) host.emit('tag-remove', { value: r });
  host.emit('change', {
    value: [...c.value],
    added: [...c.added],
    removed: [...c.removed],
    reason: c.reason,
  });
  host.announcement =
    host.announcements?.enabled === false
      ? ''
      : `${c.added.length > 0 ? 'Added' : 'Removed'} ${host.tagText(c.added[0] ?? c.removed[0])}. ${c.value.length} selected.`;
  host.syncForm();
  host.requestUpdate();
}

/** Selects every enabled option of the list. */
export function applySelectAllListed(host: AutocompleteHost): void {
  host.multiModel.selectMany(
    host.results
      .filter((o) => !o.disabled)
      .map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
}

/** Selects a group and reports it. */
export function applySelectGroup(host: AutocompleteHost, key: string): void {
  const opts = getGroupOptionsOf(host, key);
  host.multiModel.selectMany(
    opts.map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
  host.emit('group-selection-change', {
    key,
    selected: true,
    count: opts.length,
  });
}

/** Clears a group and reports it. */
export function applyDeselectGroup(host: AutocompleteHost, key: string): void {
  const opts = getGroupOptionsOf(host, key);
  for (const o of opts)
    host.multiModel.deselect(host.optionModel.committedOf(o));
  host.emit('group-selection-change', {
    key,
    selected: false,
    count: opts.length,
  });
}

/** Selects every option that matches the typed text; returns how many. */
export function computeSelectAllMatching(host: AutocompleteHost): number {
  const all = host.filterOptions(
    host.typed ? host.model.inputValue : '',
  ).filter((o) => !o.disabled);
  host.multiModel.selectMany(
    all.map((o) => host.optionModel.committedOf(o)),
    'selectAll',
  );
  return all.length;
}
