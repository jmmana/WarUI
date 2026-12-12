export interface TransferMessages {
  [key: string]: string;
}

/** Default English strings; `{name}` placeholders are filled by the element. */
export const transferListMessages: TransferMessages = {
  sourceTitle: 'Available',
  targetTitle: 'Selected',
  empty: 'No items',
  moveToTarget: 'Move selected to {title}',
  moveToSource: 'Move selected to {title}',
  moveAllToTarget: 'Move all to {title}',
  moveAllToSource: 'Move all to {title}',
  moveFilteredToTarget: 'Move filtered to {title}',
  moveFilteredToSource: 'Move filtered to {title}',
  selectAll: 'Select all in {title}',
  remove: 'Remove {label}',
  hiddenSelected: '{count} selected hidden by the filter',
  showHidden: 'Show',
  moved: 'Moved {count, plural, one {# item} other {# items}} to {title}',
  movedCounts:
    'Moved {count, plural, one {# item} other {# items}} to {title}. {source} available, {target} selected',
  selectedCount: '{count, plural, one {# item} other {# items}} selected',
  announce_filter:
    '{count, plural, one {# result} other {# results}} in {title}',
  announce_reorder: '{label} moved to position {position} of {total}',
  moveItemTo: 'Move {label} to {title}',
  requiredError: 'Choose at least one item',
  minItemsError: 'Choose at least {min} items',
  maxItemsError: 'Choose at most {max} items',
  undo: 'Undo',
  redo: 'Redo',
  limit: 'Limit reached: {limit}',
  pending: 'Moving items',
  search: 'Search',
  searchIn: 'Search in {title}',
  clearSearch: 'Clear search',
  sortBy: 'Sort by',
  sortDirection: 'Toggle sort direction',
  unsorted: 'Unsorted',
  noResults: 'No results',
  resetAll: 'Reset filters',
  removeLastChip: 'Remove last filter',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToTop: 'Move to top',
  moveToBottom: 'Move to bottom',
  announce_dragStart: 'Picked up {label}',
  announce_dragOver: '{label} over {title}, position {position}',
  announce_drop: 'Dropped {label} in {title}, position {position}',
  announce_cancel: 'Drag cancelled',
  announce_rejected: 'Drop not allowed: {reason}',
  allTransferred: 'Everything was moved',
  noData: 'No items',
  noMatches: 'No results',
  loading: 'Loading',
  loadError: 'Could not load items',
  retry: 'Retry',
  capacity: '{count} / {max}',
};

/** Fills the `{name}` placeholders of a message. */
export function transferFormat(
  message: string,
  values: Record<string, string | number> = {},
  locale?: string,
): string {
  const plural = message.replace(
    /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^{}]*\}\s*)+)\}/g,
    (_, name: string, forms: string) => {
      const n = Number(values[name] ?? 0);
      const table = new Map<string, string>();
      for (const m of forms.matchAll(/(\w+)\s*\{([^{}]*)\}/g))
        table.set(m[1] ?? '', m[2] ?? '');
      let cat = 'other';
      try {
        cat = new Intl.PluralRules(locale).select(n);
      } catch {
        /* unknown locale */
      }
      return (table.get(cat) ?? table.get('other') ?? '').replace(
        /#/g,
        String(n),
      );
    },
  );
  return plural.replace(/\{(\w+)\}/g, (_, name: string) =>
    String(values[name] ?? ''),
  );
}
