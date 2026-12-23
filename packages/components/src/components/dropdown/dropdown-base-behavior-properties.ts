import { WarPopover } from '../popover/war-popover.js';
import { asBoolean } from './dropdown-converters.js';
import type { WarDropdownItem, WarDropdownIndicator, WarDropdownSurface } from './dropdown-types.js';
import { DropdownBaseTrigger } from './dropdown-base-trigger.js';

/** Reorder, virtual list, focus, indicator and internal state properties of the dropdown. */
export abstract class DropdownBaseBehaviorProperties extends DropdownBaseTrigger {
  static override properties = {
    ...WarPopover.properties,
    reorderable: { type: Boolean },

    virtual: { type: Boolean },

    itemHeight: { type: Number, attribute: 'item-height' },

    itemTemplate: { attribute: false },

    formatValue: { attribute: false },

    keyNames: { attribute: false },

    registerShortcuts: { type: Boolean, attribute: 'register-shortcuts' },

    loop: { converter: asBoolean },

    initialFocus: { attribute: 'initial-focus' },

    focusMode: { attribute: 'focus-mode' },

    tabBehaviour: { attribute: 'tab-behaviour' },

    focusableDisabled: { type: Boolean, attribute: 'focusable-disabled' },

    indicator: {},

    surface: {},

    required: { type: Boolean },

    active: { state: true },

    query: { state: true },

    path: { state: true },

    loaded_: { state: true },

    scrolled: { state: true },

    collapsed: { state: true },

    note: { state: true },
  };


  declare reorderable: boolean;

  declare virtual: boolean;

  declare itemHeight: number;

  declare itemTemplate: ((item: WarDropdownItem) => unknown) | undefined;

  declare formatValue: ((value: string) => string) | undefined;

  declare keyNames: Record<string, string> | undefined;

  declare registerShortcuts: boolean;

  declare loop: boolean;

  declare initialFocus: 'first' | 'last' | 'selected' | 'none';

  declare focusMode: 'roving' | 'activedescendant';

  declare tabBehaviour: 'close' | 'trap' | 'natural';

  declare focusableDisabled: boolean;

  declare indicator: WarDropdownIndicator;

  declare surface: WarDropdownSurface;

  declare required: boolean;


  declare private active: string;

  declare private query: string;

  /** Ids of the open submenu chain. */
  declare private path: string[];

  declare private loaded_: readonly WarDropdownItem[] | undefined;

  declare private scrolled: number;

  declare private collapsed: string[];

  declare private note: string;

  constructor() {
    super();
    Object.assign(this, {
      reorderable: false,
      virtual: false,
      itemHeight: 32,
      registerShortcuts: false,
      loop: true,
      initialFocus: 'first',
      focusMode: 'roving',
      tabBehaviour: 'close',
      focusableDisabled: false,
      indicator: 'check',
      surface: 'raised',
      required: false,
      active: '',
      query: '',
      path: [],
      scrolled: 0,
      collapsed: [],
    } satisfies Partial<Record<string, unknown>>);
  }
}
