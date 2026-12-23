import { asBoolean } from './dropdown-converters.js';
import type { WarDropdownItem } from './dropdown-types.js';
import { DropdownBaseSearchProperties } from './dropdown-base-search-properties.js';

/** Items, selection, limits and split-button properties of the dropdown. */
export abstract class DropdownBaseSelectionProperties extends DropdownBaseSearchProperties {
  static override properties = {
    ...DropdownBaseSearchProperties.properties,
    items: { attribute: false },

    placeholder: {},

    selectable: { type: Boolean },

    multiple: { type: Boolean },

    values: { attribute: false },

    defaultValue: { attribute: 'default-value' },

    closeOnSelect: { converter: asBoolean, attribute: 'close-on-select' },

    brand: {},

    lazyPanel: { converter: asBoolean, attribute: 'lazy-panel' },

    menuBar: { attribute: 'menu-bar' },

    hoverSwitch: { converter: asBoolean, attribute: 'hover-switch' },

    minSelected: { type: Number, attribute: 'min-selected' },

    maxSelected: { type: Number, attribute: 'max-selected' },

    limitMessage: { attribute: 'limit-message' },

    selectAll: { type: Boolean, attribute: 'select-all' },

    beforeChange: { attribute: false },

    triggerRender: { attribute: false },

    splitButton: { type: Boolean, attribute: 'split-button' },

    defaultAction: { attribute: 'default-action' },

    rememberLast: { type: Boolean, attribute: 'remember-last' },

    triggerBadge: { attribute: 'trigger-badge' },

    disabledReason: { attribute: 'disabled-reason' },

    busy: { type: Boolean },
  };



  declare items: readonly WarDropdownItem[] | undefined;

  declare placeholder: string;

  /** Items act as options: choosing one sets `value`. */
  declare selectable: boolean;

  declare multiple: boolean;

  declare values: string[];

  declare defaultValue: string;

  declare closeOnSelect: boolean;

  /** Brand colour (`#hex`) or JSON `{color, radius, font, scheme}`: builds a full theme with contrast checks. */
  declare brand: string;

  /** Render the item list only while the panel is open, so hundreds of triggers stay light. */
  declare lazyPanel: boolean;

  /** Name of a menu bar group: dropdowns sharing it behave like desktop menus. */
  declare menuBar: string;

  /** In a menu bar, hovering a neighbour opens it while another is open. */
  declare hoverSwitch: boolean;

  declare minSelected: number;

  declare maxSelected: number;

  declare limitMessage: string;

  declare selectAll: boolean;

  declare beforeChange:
    ((values: string[]) => boolean | Promise<boolean>) | undefined;

  declare triggerRender:
    ((selected: readonly WarDropdownItem[]) => unknown) | undefined;

  declare splitButton: boolean;

  declare defaultAction: string;

  declare rememberLast: boolean;

  declare triggerBadge: string;

  declare disabledReason: string;

  declare busy: boolean;

  constructor() {
    super();
    Object.assign(this, {
      placeholder: '',
      selectable: false,
      multiple: false,
      values: [],
      defaultValue: '',
      closeOnSelect: true,
      minSelected: 0,
      maxSelected: 0,
      limitMessage: '',
      selectAll: false,
      splitButton: false,
      defaultAction: '',
      menuBar: '',
      brand: '',
      lazyPanel: true,
      hoverSwitch: true,
      rememberLast: false,
      triggerBadge: '',
      disabledReason: '',
      busy: false,
    } satisfies Partial<Record<string, unknown>>);
  }
}
