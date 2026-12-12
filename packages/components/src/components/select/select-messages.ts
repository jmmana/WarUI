/** Every built-in text; `{count}`, `{label}` are replaced. */
export interface WarSelectMessages {
  required: string;
  clear: string;
  search: string;
  loading: string;
  empty: string;
  minQuery: string;
  loadError: string;
  retry: string;
  results: string;
  selected: string;
  cleared: string;
  noOptions: string;
  summary: string;
  maxReached: string;
  minReached: string;
  validating: string;
  remove: string;
  more: string;
  selectAll: string;
  done: string;
  cancel: string;
  create: string;
  created: string;
  creating: string;
  createError: string;
  tooShort: string;
  tooLong: string;
  pinnedSection: string;
  recentSection: string;
  selectedSection: string;
  allSection: string;
  pin: string;
  unpin: string;
  pinLimit: string;
  clearRecent: string;
  removeRecent: string;
  sortMenu: string;
  moved: string;
  incompatible: string;
  requiredBy: string;
  requires: string;
  unavailable: string;
  parentEmpty: string;
  groupEmpty: string;
  showUnavailable: string;
  unavailableCount: string;
  stale: string;
  checking: string;
  clearAll: string;
  selectedOnly: string;
  countOf: string;
  selectAllCount: string;
  selectResults: string;
  emptySelected: string;
  emptySelectedQuery: string;
  changes: string;
  pending: string;
  moreSelected: string;
  confirmRemove: string;
  removedValue: string;
  loadMore: string;
  endOfList: string;
  loadedCount: string;
  loadedOf: string;
  treeExpanded: string;
  treeCollapsed: string;
  treeLeaf: string;
  undo: string;
  recentSearches: string;
  clearSearches: string;
}

/** A text, plural forms keyed by `Intl.PluralRules`, or a function. */
export type WarSelectMessageOverrides = Partial<
  Record<
    keyof WarSelectMessages,
    | string
    | Partial<Record<Intl.LDMLPluralRule, string>>
    | ((data: { count: number; label: string }) => string)
  >
>;

export const defaultMessages: WarSelectMessages = {
  required: 'Please select an option.',
  clear: 'Clear selection',
  search: 'Search options',
  loading: 'Loading…',
  empty: 'No results',
  minQuery: 'Type at least {count} characters',
  loadError: 'Could not load options',
  retry: 'Retry',
  results: '{count} results available',
  selected: '{label} selected',
  cleared: 'Selection cleared',
  noOptions: 'No options',
  summary: '{count} selected',
  maxReached: 'Maximum of {count} reached',
  minReached: 'At least {count} required',
  validating: 'Validating...',
  remove: 'Remove {label}',
  more: '+{count}',
  selectAll: 'Select all',
  done: 'Done',
  cancel: 'Cancel',
  create: 'Create "{label}"',
  created: '{label} created',
  creating: 'Creating…',
  createError: 'Could not create "{label}"',
  tooShort: 'Type at least {count} characters to create',
  tooLong: 'At most {count} characters',
  pinnedSection: 'Pinned',
  recentSection: 'Recent',
  selectedSection: 'Selected',
  allSection: 'All',
  pin: 'Pin {label}',
  unpin: 'Unpin {label}',
  pinLimit: 'At most {count} pinned options',
  clearRecent: 'Clear recent',
  removeRecent: 'Remove {label} from recent',
  sortMenu: 'Sort options',
  moved: '{label} moved',
  incompatible: 'Incompatible with {label}',
  requiredBy: 'Required by {label}',
  requires: 'Requires {label}',
  unavailable: 'Unavailable',
  parentEmpty: 'Choose the parent field first',
  groupEmpty: 'No available options',
  showUnavailable: 'Show unavailable',
  unavailableCount: '{count} unavailable',
  stale: 'The selection is no longer available',
  checking: 'Checking availability…',
  clearAll: 'Clear all',
  selectedOnly: 'Selected only',
  countOf: '{count} of {total} selected',
  selectAllCount: 'Select all {count}',
  selectResults: 'Select {count} results',
  emptySelected: 'No options selected',
  emptySelectedQuery: 'No selected options match "{label}"',
  changes: 'Unapplied changes: {count}',
  pending: 'Unapplied changes',
  moreSelected: '{count} more selected',
  confirmRemove: 'Press Backspace again to remove {label}',
  removedValue: '{label} removed',
  loadMore: 'Load more',
  endOfList: 'End of list',
  loadedCount: 'Showing {count}',
  loadedOf: 'Showing {count} of {total}',
  treeExpanded: 'level {count}, expanded',
  treeCollapsed: 'level {count}, collapsed',
  treeLeaf: 'level {count}',
  undo: 'Undo',
  recentSearches: 'Recent searches',
  clearSearches: 'Clear recent searches',
};

export function format(
  key: keyof WarSelectMessages,
  overrides: WarSelectMessageOverrides,
  locale: string | undefined,
  data: string | number,
): string {
  const count = typeof data === 'number' ? data : 0;
  const label = String(data);
  const entry = overrides[key] ?? defaultMessages[key];
  if (typeof entry === 'function') return entry({ count, label });
  const text =
    typeof entry === 'string'
      ? entry
      : (entry[new Intl.PluralRules(locale).select(count)] ??
        entry.other ??
        defaultMessages[key]);
  const number =
    typeof data === 'number'
      ? new Intl.NumberFormat(locale).format(data)
      : label;
  return text.replace(/\{(count|label)\}/, () => number);
}
