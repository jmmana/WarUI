import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html, nothing } from 'lit';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Toggles an option of a multiple selection. */
export function applyMultiChoose(host: AutocompleteHost, option: OptionItem<unknown>): void {
  const value = host.optionModel.committedOf(option);
  if (host.multiModel.has(value)) {
    if (host.toggleOnReselect) host.multiModel.deselect(value);
  } else host.multiModel.select(value);
  if (host.clearQueryOnSelect) host.applyResetQuery();
  if (host.closeOnPick) host.setOpen(false);
  host.input?.focus();
  host.requestUpdate();
}

/** Renders the select-all row of a multiple selection. */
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

registerAutoCompleteFeature('multi', { MultiValueModel, renderSelectAll, applyMultiChoose });
