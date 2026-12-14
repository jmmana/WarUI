import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA03: Record<string, TransferSpec> = {
  'TRAN-A03-F01': [
    'Independent search box per list',
    'Typing in one box narrows only that list to items whose label contains the text (case-insensitive by default). The other list is unaffected. Turning a search box off removes it and restores the full list for that side. The event log panel s',
    { items: transferPeople, props: { searchable: true } },
  ],
  'TRAN-A03-F02': [
    'Clear-search controls',
    'Clicking the clear (\u00d7) button empties that box, restores the full list and moves focus back to the input. Pressing Escape in a box that has text does the same thing. clearSearch() with no argument resets both lists. The clear button is hidd',
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: { enabled: true, clearable: true },
        clearOnEscape: true,
      },
    },
  ],
  'TRAN-A03-F03': [
    'Debounced search input',
    'While the user types, searchInput logs every keystroke, but the list re-filters and searchChange fires only after the configured pause. With 0 ms the list filters synchronously. Pressing Enter or calling flushSearch applies the pending quer',
    { items: transferPeople, props: { searchable: true, searchDebounce: 400 } },
  ],
  'TRAN-A03-F04': [
    'Filtered vs total counts',
    "Counts update after every filter, transfer or selection change. When no filter is active, only the total shows (for example '340 items'). The custom formatter receives {visible, total, selected, selectedVisible, filtered} and its returned s",
    { items: transferPeople, props: { searchable: true, showCounts: true } },
  ],
  'TRAN-A03-F05': [
    'Case-sensitivity option',
    "When insensitive, all three beta variants match. When sensitive, only 'beta' matches. The optional 'Aa' toggle inside the search box lets end users switch the mode, and the list re-filters immediately.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: { enabled: true, caseSensitive: true },
      },
    },
  ],
  'TRAN-A03-F06': [
    'Diacritic-insensitive matching',
    "With ignoreDiacritics on, 'jose' matches 'Jos\u00e9'. Characters that NFD decomposition does not strip (\u0142, \u00f8, \u0111) match only when the custom normalizer is enabled. Turning the option off requires exact accents.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: { enabled: true, ignoreDiacritics: false },
      },
    },
  ],
  'TRAN-A03-F07': [
    'Locale-aware matching',
    "Changing the locale changes which items match the same query. For example, under tr-TR 'i' matches '\u0130', while under en-US the plain case fold applies. Sensitivity presets mirror Intl.Collator semantics for substring matching.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: {
          enabled: true,
          matchStrategy: 'collator',
          locale: 'es',
          sensitivity: 'base',
        },
      },
    },
  ],
  'TRAN-A03-F08': [
    'Match modes: contains, starts-with, word-start, exact',
    "'contains' shows Algeria, Germany, Niger and Nigeria. 'startsWith' shows Germany only. 'wordStart' shows Germany only for 'ger', and for 'new gu' with multiTerm 'all' it shows Papua New Guinea. 'exact' requires the full label.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: {
          enabled: true,
          matchMode: 'wordStart',
          multiTerm: 'any',
        },
      },
    },
  ],
  'TRAN-A03-F09': [
    'Search across multiple fields',
    "Adding 'department' makes 'sales' match people by department. Adding 'email' lets '@contoso' match. The getSearchText override replaces the field list entirely.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sourceSearch: { enabled: true, fields: ['label', 'description'] },
      },
    },
  ],
  'TRAN-A03-F10': [
    'Highlight matched text',
    "Matching segments render in <mark> elements. 'jose' highlights the full 'Jos\u00e9', including the accented \u00e9. Multi-term queries highlight every term. Turning highlighting off renders plain labels.",
    {
      items: transferPeople,
      props: { searchable: true, highlightMatches: true },
    },
  ],
  'TRAN-A03-F11': [
    'Custom filter predicate',
    "With 'replace' only the predicate decides. With 'and' items must pass both the built-in matching and the predicate. With 'or' either one is enough. refilter re-runs the filter after external data used by the predicate changes.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        filterPredicate: (item: { description?: string }, q: string) =>
          item.description === q,
        filterPredicateMode: 'or',
      },
    },
  ],
  'TRAN-A03-F12': [
    'Field filter chips',
    "Selecting chips narrows the list, combined with the text search. Each chip can show a count of matching items. 'Clear all' resets the chips and the text search. Auto-derived values update when items are transferred.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        filterChips: [
          {
            field: 'description',
            values: ['Design', 'Engineering', 'Finance'],
          },
        ],
      },
    },
  ],
  'TRAN-A03-F13': [
    'Sort by field, ascending or descending',
    'Choosing a field reorders the list. Clicking the direction toggle flips the order. Number and date types sort numerically and chronologically rather than as text. Transferred items appear in their sorted position.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        sortable: true,
        sortFields: [
          { field: 'label', label: 'Name' },
          { field: 'description', label: 'Team' },
        ],
      },
    },
  ],
  'TRAN-A03-F14': [
    'Custom comparator and multi-key sort',
    'With the comparator on, High items come first, then Medium, then Low. Within each priority, older tickets come first. Removing the secondary key falls back to stable order.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        sortKeys: [
          { field: 'description' },
          { field: 'label', direction: 'desc' },
        ],
      },
    },
  ],
  'TRAN-A03-F15': [
    'Keep-source-order option',
    'When off, items append in the order they were transferred. When on, both lists order by the original index (or orderKey) whenever no explicit sort is active. An active field sort takes precedence and the docs show this.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        keepSourceOrder: true,
        defaultValue: ['fay', 'ana'],
      },
    },
  ],
  'TRAN-A03-F16': [
    'Locale-aware and natural sort collation',
    "Switching the locale reorders the accented words per that locale's rules. Turning numeric on places 'Item 2' before 'Item 10'. caseFirst controls the order of 'apple' and 'Apple'.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        sortBy: 'label',
        sortLocale: 'es',
        sortCollation: { numeric: true },
      },
    },
  ],
  'TRAN-A03-F17': [
    'Selection behaviour under active filters',
    "With the defaults, Select all picks the 9 visible items. The notice says '2 selected items hidden by filter' with a 'Show' link that clears the filter. The transfer moves only the visible selected items unless transferScope is 'allSelected'",
    {
      items: transferPeople,
      props: {
        searchable: true,
        showHiddenSelectionHint: true,
        transferScope: 'allSelected',
      },
    },
  ],
  'TRAN-A03-F18': [
    'Transfer into a filtered list',
    "'hide' shows a notice with an 'Show' action. 'pinVisible' keeps the moved non-matching items visible with a 'new' badge until the duration ends or the query changes. 'clearFilter' resets the target search.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        onTransferIntoFiltered: 'pinVisible',
        pinnedDuration: 3000,
        defaultFilterState: {
          version: 1,
          target: { query: 'zzz', options: {}, chips: {} },
        },
      },
    },
  ],
  'TRAN-A03-F19': [
    'Controlled and external filter state',
    'Typing in the external toolbar filters the component. In controlled mode, built-in edits emit filterStateChange and only apply once the host feeds the state back. Applying JSON restores the full view.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        defaultFilterState: {
          version: 1,
          source: { query: 'ana', options: {}, chips: {} },
        },
      },
    },
  ],
  'TRAN-A03-F20': [
    'Server-side filtering and sorting',
    "Typing aborts the in-flight request through the AbortSignal and shows a loading indicator. Results replace the list and the count shows 'x of total'. Scrolling or 'Load more' fetches the next page. An error shows a retry button.",
    {
      items: transferPeople,
      props: {
        searchable: true,
        filterMode: 'server',
        dataProvider: (_l: string, q: { query: string }) =>
          Promise.resolve({
            items: transferPeople.filter((p) =>
              p.label.toLowerCase().includes(q.query.toLowerCase()),
            ),
            total: transferPeople.length,
          }),
      },
    },
  ],
  'TRAN-A03-F21': [
    'No-results state and filter recovery',
    'The source shows the no-results message with the query echoed safely, plus the action buttons. The target shows the separate empty-list message. Actions restore results immediately.',
    {
      items: transferPeople,
      props: {
        searchable: true,
        noResultsActions: ['clearSearch', 'resetAll'],
        filterText: { source: 'zzz' },
      },
    },
  ],
};
