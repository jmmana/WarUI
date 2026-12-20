import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseResultsMetrics } from './autocomplete-base-results-metrics.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { emitBuzz,closeSheet,getCollated,computeFilterOptions,getPresentation,isInSheetMode,renderSuffix,setOpen,syncForm } from './autocomplete-sheet-form.js';

export class AutocompleteBaseSheetForm extends AutocompleteBaseResultsMetrics {
  /** The options that match the query, before grouping. Subclasses may filter differently. */
  protected filterOptions(query: string): readonly OptionItem<unknown>[] { return computeFilterOptions(getAutocompleteHost(this), query); }

  private getCollated(options: readonly OptionItem<unknown>[],): readonly OptionItem<unknown>[] { return getCollated(getAutocompleteHost(this), options); }

  /** Extra controls after the clear button. */
  protected renderSuffix(): unknown { return renderSuffix(); }

  protected syncForm(): void { syncForm(getAutocompleteHost(this)); }

  protected setOpen(open: boolean): void { setOpen(getAutocompleteHost(this), open); }

  /** Whether the list is shown as a bottom sheet or full screen. */
  get inSheetMode(): boolean { return isInSheetMode(getAutocompleteHost(this)); }

  /** `dropdown`, `sheet` or `fullscreen`, as last decided. */
  getPresentation(): string { return getPresentation(getAutocompleteHost(this)); }

  private emitBuzz(kind: 'selection' | 'threshold'): void { emitBuzz(getAutocompleteHost(this), kind); }

  /** Closes the sheet and reports why (`close-button`, `done`, `swipe`, `back`, ...). */
  closeSheet(reason = 'api'): void { closeSheet(getAutocompleteHost(this), reason); }
}
