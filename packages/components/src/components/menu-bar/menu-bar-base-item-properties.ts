import { asBoolean } from './menu-bar-converters.js';
import type { WarMenuBarItem } from './menu-bar-types.js';
import type { PropertyDeclarations } from 'lit';
import { MenuBarBaseOverflowProperties } from './menu-bar-base-overflow-properties.js';

/** Items, label, open and orientation properties of the menu bar. */
export abstract class MenuBarBaseItemProperties extends MenuBarBaseOverflowProperties {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },

    label: {},

    openOn: { attribute: 'open-on' },

    openDelay: { type: Number, attribute: 'open-delay' },

    closeDelay: { type: Number, attribute: 'close-delay' },

    orientation: { reflect: true },

    align: { reflect: true },

    currentHref: { attribute: 'current-href' },

    matchMode: { attribute: 'match-mode' },

    overflow: { converter: asBoolean },
  };



  declare items: readonly WarMenuBarItem[] | undefined;

  declare label: string;

  declare openOn: 'click' | 'hover';

  declare openDelay: number;

  declare closeDelay: number;

  declare orientation: 'horizontal' | 'vertical';

  declare align: 'start' | 'center' | 'end' | 'between';

  declare currentHref: string;

  declare matchMode: 'exact' | 'prefix';

  /** Move items that do not fit into a More menu. */
  declare overflow: boolean;

  /** Sets the default values of the item properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      label: '',
      openOn: 'click',
      openDelay: 120,
      closeDelay: 300,
      orientation: 'horizontal',
      align: 'start',
      currentHref: '',
      matchMode: 'prefix',
      overflow: true,
    } satisfies Partial<Record<string, unknown>>);
  }

}
