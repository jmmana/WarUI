import { asBoolean } from './menu-bar-converters.js';
import type { PropertyDeclarations } from 'lit';
import { MenuBarBaseRender } from './menu-bar-base-render.js';

/** Gesture and internal view state properties of the menu bar. */
export abstract class MenuBarBaseStateProperties extends MenuBarBaseRender {
  static override properties: PropertyDeclarations = {
    gestures: { type: Boolean },

    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },

    lazyMenus: { attribute: 'lazy-menus', converter: asBoolean },

    armed: { state: true },

    focused: { state: true },

    opened: { state: true },

    hiddenCount: { state: true },

    narrow: { state: true },

    offscreen: { state: true },

    low: { state: true },
  };


  /** Swipes: along the bar's start edge goes back a level, across an open menu closes it. */
  declare gestures: boolean;

  /** Distance in pixels a swipe needs. */
  declare swipeThreshold: number;

  /** Create each top-level menu the first time it is used. */
  declare lazyMenus: boolean;

  declare private armed: readonly string[];


  declare private focused: string;

  declare private opened: string;

  declare private hiddenCount: number;

  declare private narrow: boolean;

  declare private offscreen: boolean;

  declare private low: boolean;

  /** Sets the default values of the state properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      gestures: false,
      swipeThreshold: 48,
      lazyMenus: true,
      armed: [],
      focused: '',
      opened: '',
      hiddenCount: 0,
      narrow: false,
      offscreen: false,
      low: false,
    } satisfies Partial<Record<string, unknown>>);
  }

}
