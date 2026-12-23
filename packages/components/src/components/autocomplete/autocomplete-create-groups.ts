import { getEntryText } from './autocomplete-tags-values.js';
import { applyResetQuery } from './autocomplete-multi-overflow.js';
import { html,nothing } from 'lit';
import { autoCompleteEntryKey } from './autocomplete-entry.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Executes renderCreateRow for WarAutocomplete. */
export function renderCreateRow(host: AutocompleteHost): unknown {
  if (!host.creatable) return nothing;
  const text = getEntryText(host, host.model.inputValue);
  if (!text || !host.typed) return nothing;
  const key = (t: string) => autoCompleteEntryKey(t, host.duplicateCompare);
  if (host.optionModel.options.some((o) => key(o.label) === key(text)))
    return nothing;
  return html`<div
    part="create-row"
    role="option"
    aria-selected="false"
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => applyCommitCreate(host, text)}
  >
    ${host.createOptionLabel?.(text) ?? `Create "${text}"`}
  </div>`;
}

/** Executes applyCommitCreate for WarAutocomplete. */
export function applyCommitCreate(host: AutocompleteHost, text: string): void {
  if (host.multiple) {
    if (host.applyAddTag(text)) applyResetQuery(host);
  } else {
    host.model.select(text);
    host.createdValues.add(text);
    host.onCreate?.(text);
    host.emit('create', { text });
    host.setOpen(false);
  }
  host.requestUpdate();
}

/** Executes applyCollapseGroup for WarAutocomplete. */
export function applyCollapseGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.collapse(key);
  host.emit('group-toggle', { key, collapsed: true });
  host.requestUpdate();
}

/** Executes applyExpandGroup for WarAutocomplete. */
export function applyExpandGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.expand(key);
  host.emit('group-toggle', { key, collapsed: false });
  host.requestUpdate();
}

/** Executes toggleGroup for WarAutocomplete. */
export function toggleGroup(host: AutocompleteHost, key: string): void {
  if (host.groupModel?.isCollapsed(key)) host.expandGroup(key);
  else host.collapseGroup(key);
}

/** Executes openMoreInGroup for WarAutocomplete. */
export function openMoreInGroup(host: AutocompleteHost, key: string): void {
  host.groupModel?.showMore(key);
  host.emit('group-show-more', { key });
  host.requestUpdate();
}

/** Executes getGroupState for WarAutocomplete. */
export function getGroupState(host: AutocompleteHost): readonly string[] {
  return host.groupModel?.collapsedKeys ?? [];
}

// Public names kept at this path; the code lives with its feature.
export { getGroupConfig, getGroupStorage } from './autocomplete-group-config.js';
export { measureTags } from './autocomplete-feature-tags-layout.js';
export { renderSelectAll } from './autocomplete-multi-choose.js';
