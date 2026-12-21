import { defaultTrue } from './anchor-constants.js';
import type { WarAnchorItem } from './anchor-model.js';
import type { PropertyDeclarations } from 'lit';
import { AnchorBaseNavigationProperties } from './anchor-base-navigation-properties.js';

/** Items, value, discovery and spy properties of the anchor. */
export abstract class AnchorBaseSourceProperties extends AnchorBaseNavigationProperties {
  static override properties: PropertyDeclarations = {
    items: { attribute: false },

    value: { reflect: true },

    label: {},

    heading: {},

    autoDiscover: { type: Boolean, attribute: 'auto-discover' },

    selector: {},

    container: {},

    spy: { converter: defaultTrue },

    offset: { type: Number },

    threshold: { type: Number },

    activateLast: { converter: defaultTrue, attribute: 'activate-last' },

    throttle: { type: Number },

    lockOnClick: { converter: defaultTrue, attribute: 'lock-on-click' },
  };

  declare items: readonly WarAnchorItem[] | undefined;

  /** Id of the active section. */
  declare value: string;

  declare label: string;

  declare heading: string;

  declare autoDiscover: boolean;

  declare selector: string;

  /** Scrolling element or its selector; the page when unset. */
  declare container: string | HTMLElement | undefined;

  declare spy: boolean;

  /** Distance from the top of the container where a section becomes active. */
  declare offset: number;

  /** Extra tolerance in pixels around `offset`. */
  declare threshold: number;

  declare activateLast: boolean;

  /** Milliseconds between two measurements. */
  declare throttle: number;

  declare lockOnClick: boolean;

  /** Sets the default values of the source properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      value: '',
      label: '',
      heading: '',
      autoDiscover: false,
      selector: 'h1, h2, h3',
      spy: true,
      offset: 0,
      threshold: 4,
      activateLast: true,
      throttle: 50,
      lockOnClick: true,
    });
  }

}
