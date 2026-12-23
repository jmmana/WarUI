import type { WarResizableBoxPreset } from './resizable-box-types.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { ResizableBoxBaseKeyboard } from './resizable-box-base-keyboard.js';

/** Size, handle and look properties of the resizable box. */
export abstract class ResizableBoxBaseProperties extends ResizableBoxBaseKeyboard {
  static override properties = {
    ...WarKitElement.properties,
    width: {},

    height: {},

    minWidth: { attribute: 'min-width' },

    maxWidth: { attribute: 'max-width' },

    minHeight: { attribute: 'min-height' },

    maxHeight: { attribute: 'max-height' },

    handles: {},

    axis: {},

    step: { type: Number },

    largeStep: { type: Number, attribute: 'large-step' },

    snapPoints: { type: Array, attribute: 'snap-points' },

    snapThreshold: { type: Number, attribute: 'snap-threshold' },

    aspectRatio: { attribute: 'aspect-ratio' },

    constrainToParent: { type: Boolean, attribute: 'boxConstrain-to-parent' },

    disabled: { type: Boolean, reflect: true },

    storageKey: { attribute: 'storage-key' },

    presets: { type: Array },

    variant: { reflect: true },

    handleStyle: { attribute: 'handle-style' },

    showSizeBadge: { attribute: 'show-size-badge' },

    unstyled: { type: Boolean },

    animated: { type: Boolean },

    respectReducedMotion: {
      type: Boolean,
      attribute: 'respect-reduced-motion',
    },
  };



  declare width: string | number | null;

  declare height: string | number | null;

  declare minWidth: string | number | null;

  declare maxWidth: string | number | null;

  declare minHeight: string | number | null;

  declare maxHeight: string | number | null;

  declare handles: string | string[] | null;

  declare axis: 'both' | 'horizontal' | 'vertical';

  declare step: number;

  declare largeStep: number;

  declare snapPoints: number[];

  declare snapThreshold: number;

  declare aspectRatio: string | number | null;

  declare constrainToParent: boolean;

  declare disabled: boolean;

  declare storageKey: string;

  declare presets: WarResizableBoxPreset[];

  declare variant: 'bordered' | 'card' | 'ghost';

  declare handleStyle: 'line' | 'grip' | 'subtle';

  declare showSizeBadge: 'never' | 'while-resizing' | 'always';

  declare unstyled: boolean;

  declare animated: boolean;

  declare respectReducedMotion: boolean;

  constructor() {
    super();
    this.width = null;
    this.height = null;
    this.minWidth = null;
    this.maxWidth = null;
    this.minHeight = null;
    this.maxHeight = null;
    this.handles = 'e s se';
    this.axis = 'both';
    this.step = 1;
    this.largeStep = 10;
    this.snapPoints = [];
    this.snapThreshold = 8;
    this.aspectRatio = null;
    this.constrainToParent = false;
    this.disabled = false;
    this.storageKey = '';
    this.presets = [];
    this.variant = 'bordered';
    this.handleStyle = 'line';
    this.showSizeBadge = 'never';
    this.unstyled = false;
    this.animated = false;
    this.respectReducedMotion = true;
  }

}
