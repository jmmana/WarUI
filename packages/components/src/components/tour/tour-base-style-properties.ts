import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';
import { defaultTrueConverter } from '../../base/converters.js';
import { type WarTourPlacement, type WarTourShape } from './tour-model.js';

import { WarTourBaseLabelProperties } from './tour-base-label-properties.js';

/** Mode, overlay, spotlight, placement, animation and mobile layout properties of the tour. */
export abstract class WarTourBaseStyleProperties extends WarTourBaseLabelProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    mode: { reflect: true },
    overlay: { converter: defaultTrueConverter },
    spotlightPadding: { type: Number, attribute: 'spotlight-padding' },
    spotlightRadius: { type: Number, attribute: 'spotlight-radius' },
    shape: {},
    pulse: { type: Boolean },
    placement: {},
    flip: { converter: defaultTrueConverter },
    arrow: {},
    scrollIntoViewOnStep: {
      attribute: 'scroll-into-view',
      converter: defaultTrueConverter,
    },
    overlayClick: { attribute: 'overlay-click' },
    closeOnEsc: { attribute: 'close-on-esc', converter: defaultTrueConverter },
    container: {},
    animation: { converter: defaultTrueConverter },
    duration: { type: Number },
    easing: {},
    entrance: {},
    mobileLayout: { attribute: 'mobile-layout' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    nextLabel: { attribute: 'next-label' },
  };

  declare mode: 'overlay' | 'inline';
  declare overlay: boolean;
  declare spotlightPadding: number;
  declare spotlightRadius: number;
  declare shape: WarTourShape;
  declare pulse: boolean;
  declare placement: WarTourPlacement;
  declare flip: boolean;
  declare arrow: 'arrow' | 'line' | 'none';
  declare scrollIntoViewOnStep: boolean;
  declare overlayClick: 'none' | 'close' | 'next';
  declare closeOnEsc: boolean;
  declare container: string;
  declare animation: boolean;
  declare duration: number;
  declare easing: string;
  declare entrance: 'fade' | 'slide' | 'scale' | 'none';
  declare mobileLayout: 'sheet' | 'popover';
  declare mobileBreakpoint: number;
  declare nextLabel: string;

  constructor() {
    super();
    this.mode = 'overlay';
    this.overlay = true;
    this.spotlightPadding = 8;
    this.spotlightRadius = 8;
    this.shape = 'rect';
    this.pulse = false;
    this.placement = 'bottom';
    this.flip = true;
    this.arrow = 'arrow';
    this.scrollIntoViewOnStep = true;
    this.overlayClick = 'none';
    this.closeOnEsc = true;
    this.container = '';
    this.animation = true;
    this.duration = 200;
    this.easing = 'ease';
    this.entrance = 'fade';
    this.mobileLayout = 'sheet';
    this.mobileBreakpoint = 600;
    this.nextLabel = '';
  }
}
