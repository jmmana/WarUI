import { TREE_A11Y_MESSAGES } from './tree-a11y.js';

/** Every built-in visible string of the grid, with its English default. */
export const TREE_MESSAGES: Readonly<Record<string, string>> = {
  ...TREE_A11Y_MESSAGES,
  noRows: 'No data',
  noItems: 'No items',
  loadingText: 'Loading',
  yes: 'Yes',
  no: 'No',
  pinned: 'Pinned',
  pinnedRows: 'Pinned rows',
  summary: 'Summary',
  totals: 'Totals',
  columns: 'Columns',
  searchColumns: 'Search columns',
  expandGroup: 'Expand group',
  collapseGroup: 'Collapse group',
  resizeColumn: 'Resize {column}',
  loadMore: 'Load more',
  loadMoreRemaining: 'Load more ({count} remaining)',
  expand: 'Expand',
  collapse: 'Collapse',
  invalidThemeCss: 'The theme file could not be read',
  expandedMinimal: '{label} expanded',
  expandedVerbose:
    '{label} expanded, {count, plural, one {# child} other {# children}}, level {level}, position {position} of {size}',
  invalidNumber: 'Enter a number',
  selectedCount:
    '{count, plural, zero {Nothing selected} one {# row selected} other {# rows selected}}',
  childCount: '{count, plural, one {# child} other {# children}}',
  invalidDate: 'Enter a valid date',
};


/** The built-in icon names, with the place each one is drawn. */
export const TREE_ICONS: Readonly<
  Record<string, { usage: string; mirrorInRtl: boolean }>
> = {
  expand: { usage: 'Toggle of a collapsed row', mirrorInRtl: true },
  collapse: { usage: 'Toggle of an expanded row', mirrorInRtl: false },
  loading: { usage: 'Toggle while children load', mirrorInRtl: false },
  sortAsc: { usage: 'Column header, ascending sort', mirrorInRtl: false },
  sortDesc: { usage: 'Column header, descending sort', mirrorInRtl: false },
  check: { usage: 'Boolean cell, true', mirrorInRtl: false },
  cross: { usage: 'Boolean cell, false', mirrorInRtl: false },
};


/** The public ::part() names: a semver-stable API. Class names are private. */
export const TREE_PARTS: Readonly<Record<string, string>> = {
  scroller: 'The scrolling frame',
  grid: 'The treegrid element',
  header: 'The header row group',
  'header-cell': 'A column header cell',
  body: 'The body row group',
  row: 'A data row',
  cell: 'A data cell',
  'tree-cell': 'The cell that holds the tree column',
  toggle: 'The expand and collapse toggle',
  icon: 'A replaceable icon',
  expanded: 'State part of an expanded row',
  collapsed: 'State part of a collapsed expandable row',
  leaf: 'State part of a row without children',
  selected: 'State part of a selected row',
  'level-badge': 'Level badge of rows deeper than the indent cap',
  'row-number': 'Hierarchical row number',
  'count-badge': 'Child count of a collapsed row',
  empty: 'The empty state',
  footer: 'The footer region',
  'summary-row': 'Aggregate summary row',
  'filter-row': 'The filter row',
  search: 'The search box',
};
