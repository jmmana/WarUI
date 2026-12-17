import { type WarSidebarItem } from './sidebar-model.js';
import { type PropertyDeclarations } from 'lit';
import { SidebarFeaturePropertiesBase } from './sidebar-base-feature-properties.js';

/** Declares the data, locale and accessibility properties of the sidebar. */
export class SidebarLocalePropertiesBase extends SidebarFeaturePropertiesBase {
  static override properties: PropertyDeclarations = {
    loadChildren: { attribute: false },
    itemTemplate: { attribute: false },
    data: { attribute: false },
    adapter: { attribute: false },
    configVersion: { type: Number, attribute: 'config-version' },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    virtual: { type: Boolean },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    maxBadge: { type: Number, attribute: 'max-badge' },
    dateFormat: { attribute: false },
    timeZone: { type: String, attribute: 'time-zone' },
    calendar: { type: String },
    sortLabels: { type: Boolean, attribute: 'sort-labels' },
    maxLabel: { type: Number, attribute: 'max-label' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writing: { type: String, reflect: true },
    announce: { type: String },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    clock: { attribute: false },
  };

  declare loadChildren:
    ((item: WarSidebarItem) => Promise<readonly WarSidebarItem[]>) | undefined;

  declare itemTemplate:
    | ((
        item: WarSidebarItem,
        state: { active: boolean; collapsed: boolean },
      ) => unknown)
    | undefined;

  /** Raw data for `adapter`. */
  declare data: unknown;

  declare adapter: ((data: unknown) => readonly WarSidebarItem[]) | undefined;

  /** Version of the menu definition; saved choices are merged when it changes. */
  declare configVersion: number;

  declare loading: boolean;

  declare error: string;

  /** Renders only the rows in view. */
  declare virtual: boolean;

  /** Replaces built-in texts by key. */
  declare messages: Readonly<Record<string, string>> | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare numberingSystem: string;

  declare maxBadge: number;

  declare dateFormat: Intl.DateTimeFormatOptions | 'relative' | undefined;

  declare timeZone: string;

  declare calendar: string;

  declare sortLabels: boolean;

  declare maxLabel: number;

  declare pseudoLocale: boolean;

  declare writing: '' | 'vertical';

  declare announce: 'off' | 'polite' | 'assertive';

  /** Adds a hidden sentence that describes the whole menu. */
  declare textAlternative: boolean;

  /** Time source for relative dates. */
  declare clock: (() => number) | undefined;

  constructor() {
    super();

  }
}
