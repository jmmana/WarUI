import { defaultTrue } from './anchor-constants.js';
import type { WarAnchorBehavior, WarAnchorEasing, WarAnchorOrientation, WarAnchorMotion } from './anchor-types.js';
import type { PropertyDeclarations } from 'lit';
import { AnchorBaseAppearanceProperties } from './anchor-base-appearance-properties.js';

/** Scrolling, offset and affix properties of the anchor. */
export abstract class AnchorBaseScrollProperties extends AnchorBaseAppearanceProperties {
  static override properties: PropertyDeclarations = {
    behavior: {},

    duration: { type: Number },

    easing: {},

    scrollOffset: { type: Number, attribute: 'scroll-offset' },

    offsetFrom: { attribute: 'offset-from' },

    affix: { type: Boolean, reflect: true },

    offsetTop: { type: Number, attribute: 'offset-top' },

    block: {},

    orientation: { reflect: true },

    collapseBelow: { type: Number, attribute: 'collapse-below' },

    followActive: { type: Boolean, attribute: 'follow-active' },

    waitForTarget: { type: Number, attribute: 'wait-for-target' },

    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },

    scrollAncestors: {
      converter: defaultTrue,
      attribute: 'scroll-ancestors',
    },

    interruptible: { converter: defaultTrue },

    motion: { reflect: true },
  };

  declare behavior: WarAnchorBehavior;

  declare duration: number;

  declare easing: WarAnchorEasing;

  declare scrollOffset: number;

  /** Selector of a fixed header whose height is added to the offsets. */
  declare offsetFrom: string;

  declare affix: boolean;

  declare offsetTop: number;

  declare block: 'start' | 'center' | 'end';

  declare orientation: WarAnchorOrientation;

  /** Width under which the list folds into a disclosure. */
  declare collapseBelow: number;

  declare followActive: boolean;

  /** Milliseconds to wait for the section named by the URL to appear. */
  declare waitForTarget: number;

  declare restoreScroll: boolean;

  declare scrollAncestors: boolean;

  declare interruptible: boolean;

  declare motion: WarAnchorMotion;

  /** Sets the default values of the scroll properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      behavior: 'smooth',
      duration: 300,
      easing: 'ease-in-out',
      scrollOffset: 0,
      offsetFrom: '',
      affix: false,
      offsetTop: 0,
      block: 'start',
      orientation: 'vertical',
      collapseBelow: 0,
      followActive: false,
      waitForTarget: 0,
      restoreScroll: false,
      scrollAncestors: true,
      interruptible: true,
      motion: 'auto',
    });
  }

}
