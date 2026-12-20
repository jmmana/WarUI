import type { GroupModelConfig } from '@warlockcode/warui-core/listbox/group-model';
import { html,nothing } from 'lit';
import { nestedGroupKey } from './autocomplete-constants.js';
import { autoCompleteEntryKey } from './autocomplete-entry.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Executes measureTags for WarAutocomplete. */
export function measureTags(host: AutocompleteHost): void {
  const base = host.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!base || host.autoVisible !== undefined) return;
  const tags = [
    ...base.querySelectorAll<HTMLElement>(
      '[part~=tag]:not([part~=tag-overflow])',
    ),
  ];
  const total = base.clientWidth;
  if (total === 0 || tags.length === 0) return;
  host.tagWidths = tags.map((t) => t.offsetWidth + 4);
  const chip = 40;
  let used = 0;
  let fit = 0;
  for (const w of host.tagWidths) {
    const after = used + w;
    const room =
      total - host.reserveInputWidth - (fit + 1 < tags.length ? chip : 0);
    if (after > room) break;
    used = after;
    fit++;
  }
  if (fit >= tags.length) return;
  host.autoVisible = Math.max(0, fit);
  host.emit('overflow-change', { hidden: tags.length - host.autoVisible });
  host.requestUpdate();
}

/** Executes renderCreateRow for WarAutocomplete. */
export function renderCreateRow(host: AutocompleteHost): unknown {
  if (!host.creatable) return nothing;
  const text = host.entryText(host.model.inputValue);
  if (!text || !host.typed) return nothing;
  const key = (t: string) => autoCompleteEntryKey(t, host.duplicateCompare);
  if (host.optionModel.options.some((o) => key(o.label) === key(text)))
    return nothing;
  return html`<div
    part="create-row"
    role="option"
    aria-selected="false"
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => host.commitCreate(text)}
  >
    ${host.createOptionLabel?.(text) ?? `Create "${text}"`}
  </div>`;
}

/** Executes commitCreate for WarAutocomplete. */
export function commitCreate(host: AutocompleteHost, text: string): void {
  if (host.multiple) {
    if (host.addTag(text)) host.resetQuery();
  } else {
    host.model.select(text);
    host.createdValues.add(text);
    host.onCreate?.(text);
    host.emit('create', { text });
    host.setOpen(false);
  }
  host.requestUpdate();
}

/** Executes renderSelectAll for WarAutocomplete. */
export function renderSelectAll(host: AutocompleteHost): unknown {
  if (!host.multiple || !host.showSelectAll) return nothing;
  const all =
    host.results.length > 0 &&
    host.results.every((o) =>
      host.multiModel.has(host.optionModel.committedOf(o)),
    );
  return html`<div
    part="select-all"
    role="presentation"
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => (all ? host.deselectAll() : host.selectAllListed())}
  >
    ${all ? host.deselectAllText : host.selectAllText}
  </div>`;
}

/** Executes groupConfig for WarAutocomplete. */
export function groupConfig(host: AutocompleteHost): GroupModelConfig<unknown> {
  return {
    groupBy: Array.isArray(host.groupBy)
      ? nestedGroupKey(host.groupBy as readonly string[])
      : (host.groupBy as
          string | ((item: unknown) => string | null | undefined)),
    fallbackGroup: host.hideFallbackGroup ? false : host.fallbackGroupLabel,
    collapsible: host.collapsibleGroups,
    autoExpandOnMatch: host.expandOnMatch,
    showEmptyGroups: host.emptyGroupMode === 'show',
    ...(host.groupOrder ? { groupOrder: host.groupOrder } : {}),
    ...(host.groupItemSort ? { sortWithin: host.groupItemSort } : {}),
    ...(host.groupLabel ? { groupLabel: host.groupLabel } : {}),
    ...(host.knownGroups ? { knownGroups: host.knownGroups } : {}),
    ...(host.groupLimit ? { maxPerGroup: host.groupLimit } : {}),
  };
}

/** Executes groupStorage for WarAutocomplete. */
export function groupStorage(host: AutocompleteHost): import('@warlockcode/warui-core').CollapseStorage {
  return {
    load: () => {
      try {
        const raw = localStorage.getItem(host.stateKey);
        return raw ? (JSON.parse(raw) as string[]) : undefined;
      } catch {
        return undefined;
      }
    },
    save: (keys) => {
      try {
        localStorage.setItem(host.stateKey, JSON.stringify(keys));
      } catch {
        /* storage unavailable */
      }
    },
  };
}

/** Executes collapseGroup for WarAutocomplete. */
export function collapseGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.collapse(key);
  host.emit('group-toggle', { key, collapsed: true });
  host.requestUpdate();
}

/** Executes expandGroup for WarAutocomplete. */
export function expandGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.expand(key);
  host.emit('group-toggle', { key, collapsed: false });
  host.requestUpdate();
}

/** Executes toggleGroup for WarAutocomplete. */
export function toggleGroup(host: AutocompleteHost, key: string): void {
  if (host.groupModel?.isCollapsed(key)) host.expandGroup(key);
  else host.collapseGroup(key);
}

/** Executes showMoreInGroup for WarAutocomplete. */
export function showMoreInGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.showMore(key);
  host.emit('group-show-more', { key });
  host.requestUpdate();
}

/** Executes getGroupState for WarAutocomplete. */
export function getGroupState(host: AutocompleteHost): readonly string[] {
  return host.groupModel?.collapsedKeys ?? [];
}
