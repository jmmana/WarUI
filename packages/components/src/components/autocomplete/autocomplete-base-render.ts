import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { nothing } from 'lit';
import { AutocompleteBasePersistence } from './autocomplete-base-persistence.js';
import { autoCompleteFeature,hasAutoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { render } from './autocomplete-render.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseRender extends AutocompleteBasePersistence {
  private renderAcTreePrefix(option: OptionItem<unknown>): unknown {
    if (!getAutocompleteHost(this).acTreeByItem.size) return nothing;
    return autoCompleteFeature('treeview').renderAcTreePrefix(this as unknown as WarAutocomplete, option);
  }

  private renderPastePreview(): unknown {
    if (!getAutocompleteHost(this).pastePreview) return nothing;
    return autoCompleteFeature('tags').renderPastePreview(this as unknown as WarAutocomplete);
  }

  private renderTags(): unknown {
    if (!getAutocompleteHost(this).multiple || !hasAutoCompleteFeature('tags')) return nothing;
    return autoCompleteFeature('tags').renderTags(this as unknown as WarAutocomplete);
  }

  private renderOverflowChip(
    hidden: number,
    rest: readonly unknown[],
  ): unknown {
    return autoCompleteFeature('tags').renderOverflowChip(this as unknown as WarAutocomplete, hidden, rest);
  }

  private renderSheetHeader(): unknown {
    const host = getAutocompleteHost(this);
    if (!host.inSheetMode || !host.open) return nothing;
    return autoCompleteFeature('sheet').renderSheetHeader(this as unknown as WarAutocomplete);
  }

  private renderSections(): unknown {
    if (getAutocompleteHost(this).sectionRows.length === 0) return nothing;
    return autoCompleteFeature('sections').renderSections(this as unknown as WarAutocomplete);
  }

  protected renderVirtualGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    return autoCompleteFeature('lists').renderVirtualGroups(
      this as unknown as WarAutocomplete,
      results,
      active,
    );
  }

  /** Rows for paging state after the options. */
  private renderPaging(count: number): unknown {
    if (!getAutocompleteHost(this).source || count === 0) return nothing;
    return autoCompleteFeature('lists').renderPaging(this as unknown as WarAutocomplete, count);
  }

  protected renderVirtual(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    return autoCompleteFeature('lists').renderVirtual(this as unknown as WarAutocomplete, results, active);
  }

  protected renderGroups(
    results: readonly OptionItem<unknown>[],
    active: OptionItem<unknown> | undefined,
  ) {
    return autoCompleteFeature('lists').renderGroups(this as unknown as WarAutocomplete, results, active);
  }

  override render() { return render(getAutocompleteHost(this)); }
}
