import { AutocompleteBaseOverlayPortal } from './autocomplete-base-overlay-portal.js';
import type { createAutoCompleteDebugSnapshot } from './autocomplete-devtools.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBasePersistence extends AutocompleteBaseOverlayPortal {
  /** A bug-report snapshot: configuration, state and warnings. The query text is redacted unless `includeQuery`. */
  getDebugSnapshot(
    options: { includeQuery?: boolean } = {},
  ): Promise<ReturnType<typeof createAutoCompleteDebugSnapshot>> {
    const host = getAutocompleteHost(this);
    const snapshot = autoCompleteFeature('devtools').createAutoCompleteDebugSnapshot;
    return Promise.resolve(
      snapshot(
        {
          options: host.options,
          dataSource: host.dataSource,
          multiple: host.multiple,
          freeSolo: host.freeSolo,
          debounce: host.debounce,
          label: host.label,
          placeholder: host.placeholder,
          disabled: host.disabled,
          readonly: host.readonly,
          virtualized: host.virtualScroll,
          maxResults: host.maxResults,
          autoHighlight: host.autoHighlight,
        },
        {
          query: host.model.inputValue,
          open: host.open,
          resultCount: host.results.length,
          activeIndex: host.tracker.index,
        },
        options,
      ),
    );
  }
}
