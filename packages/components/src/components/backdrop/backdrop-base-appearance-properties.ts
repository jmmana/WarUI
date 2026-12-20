import { DEFAULT_DURATION } from './backdrop-values.js';
import { type PropertyDeclarations } from 'lit';
import { BackdropLifecycleBase } from './backdrop-base-lifecycle.js';

/** Declares the appearance, layering and dismissal properties of the backdrop. */
export class BackdropAppearancePropertiesBase extends BackdropLifecycleBase {
  static override properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    opacity: { type: Number },
    color: {},
    blurRadius: { type: Number, attribute: 'blur' },
    background: {},
    container: {},
    fixed: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    zIndex: { type: Number, attribute: 'z-index' },
    layer: {},
    stack: {},
    transition: {},
    duration: { type: Number },
    easing: {},
    delay: { type: Number },
    minDuration: { type: Number, attribute: 'min-duration' },
    spotlight: {},
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    spotlightShape: { attribute: 'spotlight-shape' },
    spotlightRadius: { type: Number, attribute: 'spotlight-radius' },
    safeArea: { type: Boolean, attribute: 'safe-area' },
    dismissOnClick: { type: Boolean, attribute: 'dismiss-on-click' },
    dismissOnEscape: { type: Boolean, attribute: 'dismiss-on-escape' },
    pointer: {},
    lockScroll: { type: Boolean, attribute: 'lock-scroll' },
    swipe: {},
    swipeThreshold: { type: Number, attribute: 'swipe-threshold' },
    passive: { type: Boolean, reflect: true },
    closeButton: { attribute: 'close-button' },
    closeLabel: { attribute: 'close-label' },
    modal: { type: Boolean, reflect: true },
  };

  declare open: boolean;

  declare opacity: number;

  declare color: string;

  declare blurRadius: number;

  declare background: string;

  declare container: string | HTMLElement | null | undefined;

  declare fixed: boolean;

  declare zIndex: number | undefined;

  declare layer: string;

  declare stack: string;

  declare transition: string;

  declare duration: number;

  declare easing: string;

  declare delay: number;

  declare minDuration: number;

  declare spotlight: string | HTMLElement | null | undefined;

  declare spotlightPadding: number;

  declare spotlightShape: string;

  declare spotlightRadius: number;

  declare safeArea: boolean;

  declare dismissOnClick: boolean;

  declare dismissOnEscape: boolean;

  declare pointer: string;

  declare lockScroll: boolean;

  declare swipe: string;

  declare swipeThreshold: number;

  declare passive: boolean;

  declare closeButton: string;

  declare closeLabel: string;

  declare modal: boolean;

  constructor() {
    super();
    this.open = false;
    this.dismissOnClick = false;
    this.dismissOnEscape = false;
    this.pointer = 'block';
    this.lockScroll = false;
    this.swipe = 'none';
    this.swipeThreshold = 60;
    this.passive = false;
    this.closeButton = '';
    this.closeLabel = '';
    this.modal = false;
    this.opacity = 0.5;
    this.color = '';
    this.blurRadius = 0;
    this.background = '';
    this.fixed = true;
    this.zIndex = undefined;
    this.layer = 'overlay';
    this.stack = 'shared';
    this.transition = 'fade';
    this.duration = DEFAULT_DURATION;
    this.easing = 'ease-out';
    this.delay = 0;
    this.minDuration = 0;
    this.spotlightPadding = 8;
    this.spotlightShape = 'rounded';
    this.spotlightRadius = 8;
    this.safeArea = false;
  }
}
