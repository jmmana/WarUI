import { SheetBaseSessionProperties } from './sheet-base-session-properties.js';
import type { WarBottomSheetBackdrop, WarBottomSheetVariant, WarBottomSheetRadius, WarBottomSheetInputProfiles } from './sheet-types.js';
import { onByDefault } from './sheet-constants.js';
import { height, show, hide, skip } from './sheet-api.js';
import { keyboard } from './sheet-layout.js';
import { dismiss, trap } from './sheet-focus.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de gestos, inercia, resistencia, scroll y persistencia de `WarBottomSheet`. */
export class SheetBaseGestureProperties extends SheetBaseSessionProperties {
  static override properties: PropertyDeclarations = {
    velocityWindow: { type: Number, attribute: 'velocity-window' },
    maxSkip: { type: Number, attribute: 'max-skip' },
    resistance: { type: Number },
    resistanceCap: { type: Number, attribute: 'resistance-cap' },
    dismissThreshold: { type: Number, attribute: 'dismiss-threshold' },
    dragDismiss: { converter: onByDefault, attribute: 'drag-dismiss' },
    swipeDirection: { attribute: 'swipe-direction' },
    edgeReveal: { type: Boolean, attribute: 'edge-reveal' },
    edgeSize: { type: Number, attribute: 'edge-size' },
    inputProfiles: { attribute: false },
    variant: { reflect: true },
    radius: { reflect: true },
    theme: { reflect: true },
    backdrop: { reflect: true },
    flattenOnFullHeight: {
      type: Boolean,
      attribute: 'flatten-on-full-height',
    },
    showHandle: { converter: onByDefault, attribute: 'show-handle' },
    handlePosition: { attribute: 'handle-position' },
    stickyHeader: { converter: onByDefault, attribute: 'sticky-header' },
    stickyFooter: { converter: onByDefault, attribute: 'sticky-footer' },
    density: { reflect: true },
    printMode: { attribute: 'print-mode', reflect: true },
    scrollHandoff: { converter: onByDefault, attribute: 'scroll-handoff' },
    expandOnScroll: { type: Boolean, attribute: 'expand-on-scroll' },
    containScroll: { converter: onByDefault, attribute: 'contain-scroll' },
    adjustForKeyboard: {
      type: Boolean,
      attribute: 'adjust-for-keyboard',
    },
    keyboardInset: { type: Number, attribute: 'keyboard-inset' },
    scrollKey: { attribute: 'scroll-key' },
    preserveAnchor: { type: Boolean, attribute: 'preserve-anchor' },
    trapFocus: { converter: onByDefault, attribute: 'trap-focus' },
    initialFocus: { attribute: 'initial-focus' },
    returnFocusTo: { attribute: 'return-focus-to' },
  };

  declare velocityWindow: number;

  declare maxSkip: number;

  declare resistance: number;

  declare resistanceCap: number;

  declare dismissThreshold: number;

  declare dragDismiss: boolean;

  declare swipeDirection: 'down' | 'inline-end' | 'both';

  declare edgeReveal: boolean;

  declare edgeSize: number;

  declare inputProfiles: WarBottomSheetInputProfiles;

  declare variant: WarBottomSheetVariant;

  declare radius: WarBottomSheetRadius;

  declare theme: 'auto' | 'light' | 'dark';

  declare backdrop: WarBottomSheetBackdrop;

  declare flattenOnFullHeight: boolean;

  declare showHandle: boolean;

  declare handlePosition: 'inside' | 'outside';

  declare stickyHeader: boolean;

  declare stickyFooter: boolean;

  declare density: '' | 'compact' | 'comfortable';

  declare printMode: '' | 'hide' | 'inline';

  declare scrollHandoff: boolean;

  declare expandOnScroll: boolean;

  declare containScroll: boolean;

  declare adjustForKeyboard: boolean;

  declare keyboardInset: number;

  declare scrollKey: string;

  declare preserveAnchor: boolean;

  declare trapFocus: boolean;

  declare initialFocus: string;

  declare returnFocusTo: string;

  constructor() {
    super();
    this.velocityWindow = 100;
    this.maxSkip = 1;
    this.resistance = 0.35;
    this.resistanceCap = 48;
    this.dismissThreshold = 0.5;
    this.dragDismiss = true;
    this.swipeDirection = 'down';
    this.edgeReveal = false;
    this.edgeSize = 24;
    this.inputProfiles = {};
    this.variant = '';
    this.radius = '';
    this.theme = 'auto';
    this.backdrop = '';
    this.flattenOnFullHeight = false;
    this.showHandle = true;
    this.handlePosition = 'inside';
    this.stickyHeader = true;
    this.stickyFooter = true;
    this.density = '';
    this.printMode = '';
    this.scrollHandoff = true;
    this.expandOnScroll = false;
    this.containScroll = true;
    this.adjustForKeyboard = false;
    this.keyboardInset = 0;
    this.scrollKey = '';
    this.preserveAnchor = false;
    this.trapFocus = true;
    this.initialFocus = '';
    this.returnFocusTo = '';
  }
}
