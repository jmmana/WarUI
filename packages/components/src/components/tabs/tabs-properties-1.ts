import { type WarTabsItem } from './types.js';
import { type PropertyDeclarations } from 'lit';
import { TabsBaseBehavior3 } from './tabs-base-behavior-3.js';

/** Reactive properties group 1 of the tabs. */
export class TabsProperties1 extends TabsBaseBehavior3 {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },
    value: { type: String, reflect: true },
    defaultValue: { type: String, attribute: 'default-value' },
    valueField: { type: String, attribute: 'value-field' },
    controlled: { type: Boolean },
    label: { type: String },
    description: { type: String },
    orientation: { type: String, reflect: true },
    activation: { type: String },
    lazy: { type: Boolean },
    theme: { type: String, reflect: true },
    focusDisabled: { type: Boolean, attribute: 'focus-disabled' },
    wrap: { type: Boolean },
    keymap: { attribute: false },
    badgeMax: { type: Number, attribute: 'badge-max' },
    iconPosition: { type: String, attribute: 'icon-position' },
    tabTemplate: { attribute: false },
    emptyTemplate: { attribute: false },
    emptyState: { type: Boolean, attribute: 'empty-state' },
    beforeLeave: { attribute: false },
    syncUrl: { type: String, attribute: 'sync-url' },
    urlParam: { type: String, attribute: 'url-param' },
    persistKey: { type: String, attribute: 'persist-key' },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistState: { type: Boolean, attribute: 'persist-state' },
    storage: { attribute: false },
    hashTarget: { type: Boolean, attribute: 'hash-target' },
    controls: { type: Boolean },
  };

  /** Tabs as data. When empty they are read from the panel children. */
  declare items: WarTabsItem[];

  /** Selected tab. Empty selects the first enabled tab. */
  declare value: string;

  /** Tab shown first and restored by `reset()`. */
  declare defaultValue: string;

  /** Key property of object values. */
  declare valueField: string;

  /** The host application owns `value`; selection only emits `war-change`. */
  declare controlled: boolean;

  /** Accessible name of the tab list. */
  declare label: string;

  /** Longer description of the tab list. */
  declare description: string;

  /** Layout and arrow key axis. */
  declare orientation: 'horizontal' | 'vertical';

  /** Whether arrows select the tab or only move focus. */
  declare activation: 'automatic' | 'manual';

  /** Create panel content only when first shown. */
  declare lazy: boolean;

  /** Local theme. `auto` follows the page. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';

  /** Keep disabled tabs reachable by keyboard. */
  declare focusDisabled: boolean;

  /** Arrows wrap at the ends. */
  declare wrap: boolean;

  /** Replaces the keys of the `next`, `previous`, `first` and `last` actions. */
  declare keymap: Partial<
    Record<'next' | 'previous' | 'first' | 'last', string>
  >;

  /** Largest count shown literally in a badge. */
  declare badgeMax: number;

  /** Where the icon sits. */
  declare iconPosition: 'start' | 'end' | 'top';

  /** Renders the content of a tab. */
  declare tabTemplate:
    ((item: WarTabsItem, state: { selected: boolean }) => unknown) | undefined;

  /** Renders the content of an empty panel. */
  declare emptyTemplate: ((item: WarTabsItem) => unknown) | undefined;

  /** Shows the localised empty text and action in an empty panel. */
  declare emptyState: boolean;

  /** Return false, or a message, to stay on the current tab. May be async. */
  declare beforeLeave:
    | ((
        from: string,
        to: string,
      ) => boolean | string | Promise<boolean | string>)
    | undefined;

  /** Keeps the selection in the address. */
  declare syncUrl: '' | 'hash' | 'query' | 'path';

  /** Name of the query or hash parameter. */
  declare urlParam: string;

  /** Storage key of the last used tab and of the saved layout. */
  declare persistKey: string;

  /** Milliseconds the stored tab stays valid; 0 never expires. */
  declare persistTtl: number;

  /** Also remember form values per tab. */
  declare persistState: boolean;

  /** Storage used by `persistKey`; defaults to `localStorage`. */
  declare storage: Storage | undefined;

  /** An address fragment opens the tab that contains the target. */
  declare hashTarget: boolean;

  /** Show previous and next buttons. */
  declare controls: boolean;

  constructor() {
    super();
    this.items = [];
    this.value = '';
    this.defaultValue = '';
    this.valueField = 'id';
    this.controlled = false;
    this.label = '';
    this.description = '';
    this.orientation = 'horizontal';
    this.activation = 'automatic';
    this.lazy = false;
    this.theme = 'auto';
    this.focusDisabled = false;
    this.wrap = true;
    this.keymap = {};
    this.badgeMax = 99;
    this.iconPosition = 'start';
    this.syncUrl = '';
    this.urlParam = 'tab';
    this.persistKey = '';
    this.persistTtl = 0;
    this.persistState = false;
    this.hashTarget = false;
    this.controls = false;
    this.emptyState = false;
  }
}
