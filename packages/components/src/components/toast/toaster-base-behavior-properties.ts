import { ToasterBaseLayoutProperties } from './toaster-base-layout-properties.js';
import type { WarToasterObscureStrategy } from './toast-focus.js';
import type { Message } from '@warlockcode/warui-core';
import type { WarToasterStackOrder, WarToasterTimerStart, WarToasterTransition } from './toaster-types.js';
import { text } from './toaster-lifecycle.js';
import { focus, close } from './toaster-focus.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de interacción, gestos, temas y animaciones de `WarToaster`. */
export class ToasterBaseBehaviorProperties extends ToasterBaseLayoutProperties {
  static override properties: PropertyDeclarations = {
    fullWidthBelow: { type: Number, attribute: 'full-width-below' },
    stackOrder: { type: String, attribute: 'stack-order' },
    collapsed: { type: Boolean, reflect: true },
    contained: { type: Boolean, reflect: true },
    topLayer: { type: Boolean, attribute: 'top-layer', reflect: true },
    counterMax: { type: Number, attribute: 'counter-max' },
    minDuration: { type: Number, attribute: 'min-duration' },
    maxDuration: { type: Number, attribute: 'max-duration' },
    readingSpeed: { type: Number, attribute: 'reading-speed' },
    durationScale: { type: Number, attribute: 'duration-scale' },
    timerStart: { type: String, attribute: 'timer-start' },
    bypassPriority: { type: Number, attribute: 'bypass-priority' },
    maxQueued: { type: Number, attribute: 'max-queued' },
    maxMessageLength: { type: Number, attribute: 'max-message-length' },
    normalizeText: { type: Boolean, attribute: 'normalize-text' },
    messages: { attribute: false },
    pseudo: { type: Boolean, attribute: 'pseudo', reflect: true },
    transition: { type: String, reflect: true },
    reorderTransition: {
      attribute: 'reorder-transition',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    reorderDuration: { type: Number, attribute: 'reorder-duration' },
    swipeDismissAlternative: {
      attribute: 'swipe-dismiss-alternative',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    styleStrategy: { type: String, attribute: 'style-strategy' },
    nonce: { type: String },
    styleHref: { type: String, attribute: 'style-href' },
    avoidFocusObscuring: {
      attribute: 'avoid-focus-obscuring',
      converter: (value: string | null) => value !== 'false' && value !== 'off',
    },
    obscureStrategy: { type: String, attribute: 'obscure-strategy' },
    reorderEasing: { type: String, attribute: 'reorder-easing' },
    exitTransition: {
      type: String,
      attribute: 'exit-transition',
      reflect: true,
    },
  };

  /** Below this viewport width toasts span the full width minus the offsets. */
  declare fullWidthBelow: number | undefined;

  declare stackOrder: WarToasterStackOrder;

  declare collapsed: boolean;

  declare contained: boolean;

  declare topLayer: boolean;

  declare counterMax: number;

  declare minDuration: number | undefined;

  declare maxDuration: number | undefined;

  declare readingSpeed: number | undefined;

  declare durationScale: number | undefined;

  declare timerStart: WarToasterTimerStart | undefined;

  declare bypassPriority: number | undefined;

  declare maxQueued: number | undefined;

  declare maxMessageLength: number | undefined;

  declare normalizeText: boolean | undefined;

  /** Replaces built-in strings by key; values may be plural or select messages. */
  declare messages: Readonly<Record<string, Message>> | undefined;

  /** Accents and stretches every built-in string to expose layout limits. */
  declare pseudo: boolean;

  declare transition: WarToasterTransition | (string & {});

  /** Siblings glide into place when a toast is added or removed (transform only). */
  declare reorderTransition: boolean;

  /** Reorder time in ms; `--war-toast-duration-reorder` overrides it. */
  declare reorderDuration: number | undefined;

  /** Keeps a visible close button next to every swipe gesture (WCAG 2.5.1, 2.5.7). */
  declare swipeDismissAlternative: boolean;

  /** `adopted` (constructable stylesheets, default), `link` (a stylesheet at `styleHref`) or `none`. */
  declare styleStrategy: 'adopted' | 'link' | 'none';

  /** Nonce for the stylesheet link and for style fallbacks under a strict CSP. */
  declare nonce: string;

  declare styleHref: string | undefined;

  /** Keep the focused element from being fully hidden under the region (WCAG 2.4.11). */
  declare avoidFocusObscuring: boolean;

  declare obscureStrategy: WarToasterObscureStrategy;

  declare reorderEasing: string | undefined;

  declare exitTransition: WarToasterTransition | undefined;

  constructor() {
    super();
    this.stackOrder = 'auto';
    this.collapsed = false;
    this.contained = false;
    this.topLayer = false;
    this.counterMax = 99;
    this.transition = 'slide';
    this.reorderTransition = true;
    this.swipeDismissAlternative = true;
    this.styleStrategy = 'adopted';
    this.avoidFocusObscuring = true;
    this.obscureStrategy = 'reposition';
  }
}
