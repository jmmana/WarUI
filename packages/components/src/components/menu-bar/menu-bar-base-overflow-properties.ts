import type { PropertyDeclarations } from 'lit';
import { MenuBarBaseShortcutProperties } from './menu-bar-base-shortcut-properties.js';

/** Overflow, collapse and menu option properties of the menu bar. */
export abstract class MenuBarBaseOverflowProperties extends MenuBarBaseShortcutProperties {
  static override properties: PropertyDeclarations = {
    maxVisible: { type: Number, attribute: 'max-visible' },

    breakpoint: { type: Number },

    containerBreakpoint: { type: Number, attribute: 'container-breakpoint' },

    collapseLayout: { attribute: 'collapse-layout' },

    sticky: { type: Boolean, reflect: true },

    hideOnScroll: { type: Boolean, attribute: 'hide-on-scroll' },

    bottomBelow: { type: Number, attribute: 'bottom-below' },

    density: { reflect: true },

    roles: { attribute: false },

    menuOptions: { attribute: false },
  };


  declare maxVisible: number;

  /** Collapse to one button below this window width. */
  declare breakpoint: number;

  /** Collapse to one button when the bar itself is narrower than this. */
  declare containerBreakpoint: number;

  declare collapseLayout: 'drilldown' | 'tree';

  declare sticky: boolean;

  declare hideOnScroll: boolean;

  declare bottomBelow: number;

  declare density: 'compact' | 'comfortable' | 'spacious';

  /** Roles of the current user. */
  declare roles: readonly string[] | undefined;

  /** Extra properties applied to every menu, for example `{ searchable: true }`. */
  declare menuOptions: Record<string, unknown> | undefined;

  /** Sets the default values of the overflow properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      maxVisible: 0,
      breakpoint: 0,
      containerBreakpoint: 0,
      collapseLayout: 'drilldown',
      sticky: false,
      hideOnScroll: false,
      bottomBelow: 0,
      density: 'comfortable',
    } satisfies Partial<Record<string, unknown>>);
  }

}
