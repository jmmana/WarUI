/** The options of `sorting`: how rows and category headings are ordered. */
import type {
  WarPropertyDescriptor,
  WarPropertySortMode,
} from './property-descriptor-types.js';

/** What `getSortMode` answers and `setSortMode` takes. */
export type WarPropertySortModeName =
  | 'declaration'
  | 'ordered'
  | 'alphabetical'
  | 'custom'
  | 'categorized'
  | 'categorizedAlphabetical'
  | 'categorizedCustom';

/** A property as `sorting.comparator` sees it. */
export interface WarPropertySortItem {
  readonly key: string;
  readonly path: readonly string[];
  readonly label: string;
  readonly category: string | undefined;
  /** Where the property was before it was sorted. */
  readonly declarationIndex: number;
  readonly descriptor: WarPropertyDescriptor;
}

/** A category as `sorting.categoryComparator` sees it. */
export interface WarPropertySortCategory {
  readonly name: string;
  readonly properties: readonly string[];
  /** Its place in `categoryOrder`, when it has one. */
  readonly order: number | undefined;
}

/** How one category is sorted, whatever the grid says. */
export interface WarPropertyCategorySorting {
  readonly sortMode?: WarPropertySortMode;
  /** For `custom`; without it the rows stay as declared. */
  readonly comparator?: WarPropertySorting['comparator'];
}

/** What `getState` returns and `setState` takes. */
export interface WarPropertySortState {
  readonly version: 1;
  readonly sortMode?: WarPropertySortModeName;
  readonly sortDirection?: 'asc' | 'desc';
  readonly categorySortMode?: 'alphabetical' | 'firstAppearance';
  readonly pinned?: readonly string[];
  /** Headings by name; false for the closed ones. */
  readonly categoryExpanded?: Readonly<Record<string, boolean>>;
}

export interface WarPropertySorting {
  /** Properties that stay on top, whatever the order. */
  readonly pinned?: readonly string[];
  /** On top of the grid, in a `Pinned` section (default), or of each category. */
  readonly pinScope?: 'grid' | 'category';
  /** A row menu (right click, Shift+F10, Menu key) pins and unpins. */
  readonly allowUserPinning?: boolean;
  /**
   * When a row moves after its value changed: `onCommit` (default) once the
   * editor closes, `never` until `refreshSort()`, `immediate` while typing.
   */
  readonly autoResort?: 'never' | 'onCommit' | 'immediate';
  /**
   * Saves `getState()` in `localStorage` under `persistKey` and restores it.
   * Off by default; nothing is sent anywhere. Functions such as `comparator`
   * are not saved, only the name of the mode.
   */
  readonly persistState?: boolean;
  readonly persistKey?: string;
  /** Scrolls the selected row into view when the order changes. */
  readonly scrollSelected?: boolean;
  /** One toolbar button for each, in this order, in place of the view one. */
  readonly toolbarModes?: readonly WarPropertySortModeName[];
  /** Categories sorted their own way, by name. */
  readonly categories?: Readonly<
    Record<string, WarPropertyCategorySorting | undefined>
  >;
  /** With several objects, whose order of keys counts. Default `first`. */
  readonly declarationOrder?: 'first' | 'union' | number;
  /** `sortMode` of nested rows. Default `inherit`. */
  readonly childMode?: WarPropertySortMode | 'inherit';
  /** Says each new order in the live region. */
  readonly announce?: boolean;
  /** Message with `{mode}`, `{direction}` and `{groupCount}`. */
  readonly announcement?: string;
  /** `desc` turns the comparison round; rows that tie keep their order. */
  readonly direction?: 'asc' | 'desc';
  /** Headings by alphabet, or as they first appear. */
  readonly categoryMode?: 'alphabetical' | 'firstAppearance';
  /** Where rows without `order` go, or stay as declared. Default `end`. */
  readonly unorderedPlacement?: 'end' | 'start' | 'byDeclaration';
  /**
   * Where the properties without a category go under any category sort;
   * `flat` shows them without a heading. Default `last`.
   */
  readonly uncategorized?: 'first' | 'last' | 'flatTop' | 'flatBottom';
  /** Locale of the comparison; by default the one of the grid. */
  readonly locale?: string;
  /** Options of `Intl.Collator`; `numeric` is on unless set to false. */
  readonly collator?: Intl.CollatorOptions;
  /** What alphabetical order compares. Default `label`; numbers come first. */
  readonly key?:
    | 'label'
    | ((descriptor: WarPropertyDescriptor, key: string) => string | number);
  /**
   * The order of `sortMode: 'custom'`; 0 keeps the declaration order. A
   * comparator that contradicts itself gives an order that is not defined.
   */
  readonly comparator?: (
    a: WarPropertySortItem,
    b: WarPropertySortItem,
    context: { readonly collator: Intl.Collator },
  ) => number;
  /** Orders the headings; 0 keeps the order of first appearance. */
  readonly categoryComparator?: (
    a: WarPropertySortCategory,
    b: WarPropertySortCategory,
  ) => number;
}
