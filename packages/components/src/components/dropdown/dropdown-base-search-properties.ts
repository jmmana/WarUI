import { asBoolean } from './dropdown-converters.js';
import type { WarDropdownItem, WarDropdownLayout } from './dropdown-types.js';
import { DropdownBaseBehaviorProperties } from './dropdown-base-behavior-properties.js';

/** Storage, search, remote loading and layout properties of the dropdown. */
export abstract class DropdownBaseSearchProperties extends DropdownBaseBehaviorProperties {
  static override properties = {
    ...DropdownBaseBehaviorProperties.properties,
    storageKey: { attribute: 'storage-key' },

    recent: { type: Boolean },

    maxRecent: { type: Number, attribute: 'max-recent' },

    favorites: { attribute: false },

    searchable: { type: Boolean },

    filterFn: { attribute: false },

    ignoreAccents: { converter: asBoolean, attribute: 'ignore-accents' },

    loadItems: { attribute: false },

    debounce: { type: Number },

    minChars: { type: Number, attribute: 'min-chars' },

    loadMore: { attribute: false },

    allowCreate: { type: Boolean, attribute: 'allow-create' },

    createLabel: { attribute: 'create-label' },

    emptyMessage: { attribute: 'empty-message' },

    searchPlaceholder: { attribute: 'search-placeholder' },

    submenuIcon: { attribute: 'submenu-icon' },

    sortItems: { type: Boolean, attribute: 'sort-items' },

    comparer: { attribute: false },

    stickyHeadings: { type: Boolean, attribute: 'sticky-headings' },

    collapsible: { type: Boolean },

    layout: {},

    columns: { type: Number },

    maxDepth: { type: Number, attribute: 'max-depth' },

    safeDelay: { type: Number, attribute: 'safe-delay' },
  };


  /** Saves the selection and recent items under this key. */
  declare storageKey: string;

  declare recent: boolean;

  declare maxRecent: number;

  declare favorites: readonly string[] | undefined;

  declare searchable: boolean;

  declare filterFn:
    ((item: WarDropdownItem, query: string) => number) | undefined;

  declare ignoreAccents: boolean;

  declare loadItems:
    | ((
        query: string,
        signal: AbortSignal,
      ) => Promise<readonly WarDropdownItem[]>)
    | undefined;

  declare debounce: number;

  declare minChars: number;

  declare loadMore:
    ((offset: number) => Promise<readonly WarDropdownItem[]>) | undefined;

  declare allowCreate: boolean;

  declare createLabel: string;

  declare emptyMessage: string;

  declare searchPlaceholder: string;

  /** Replaces the chevron of items with children. */
  declare submenuIcon: string;

  declare sortItems: boolean;

  declare comparer:
    ((a: WarDropdownItem, b: WarDropdownItem) => number) | undefined;

  declare stickyHeadings: boolean;

  declare collapsible: boolean;

  declare layout: WarDropdownLayout;

  declare columns: number;

  declare maxDepth: number;

  /** Time a submenu stays while the pointer crosses other items. */
  declare safeDelay: number;

  constructor() {
    super();
    Object.assign(this, {
      storageKey: '',
      recent: false,
      maxRecent: 3,
      searchable: false,
      ignoreAccents: true,
      debounce: 0,
      minChars: 0,
      allowCreate: false,
      createLabel: '',
      emptyMessage: '',
      searchPlaceholder: '',
      submenuIcon: '',
      sortItems: false,
      stickyHeadings: false,
      collapsible: false,
      layout: 'list',
      columns: 1,
      maxDepth: 5,
      safeDelay: 250,
    } satisfies Partial<Record<string, unknown>>);
  }
}
