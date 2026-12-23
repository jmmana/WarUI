import { MasonryBaseResponsiveProperties } from './masonry-base-responsive-properties.js';

/** Animation, filter, sort, reorder and virtual window properties of the masonry. */
export abstract class MasonryBaseMotionProperties extends MasonryBaseResponsiveProperties {
  static override properties = {
    ...MasonryBaseResponsiveProperties.properties,
    animated: { type: Boolean, reflect: true },

    animationDuration: { type: Number, attribute: 'animation-duration' },

    animationEasing: { attribute: 'animation-easing' },

    enterAnimation: { attribute: 'enter-animation' },

    stagger: { type: Number },

    staggerFrom: { attribute: 'stagger-from' },

    filter: {},

    filterPredicate: { attribute: false },

    sortBy: { attribute: 'sort-by' },

    sortDirection: { attribute: 'sort-direction' },

    reorderable: { type: Boolean },

    keyboardNavigation: {
      type: Boolean,
      attribute: 'keyboard-navigation',
    },

    reorderInstructions: { attribute: 'reorder-instructions' },

    visibilityThreshold: { type: Number, attribute: 'visibility-threshold' },

    observeResize: { type: Boolean, attribute: 'observe-resize' },

    breakpointSource: { attribute: 'breakpoint-source' },

    removalStrategy: { attribute: 'removal-strategy' },

    virtual: { type: Boolean },

    overscan: { type: Number },

    estimateSize: { type: Number, attribute: 'estimate-size' },

    renderBudget: { type: Number, attribute: 'render-budget' },
  };


  declare animated: boolean;

  declare animationDuration: number;

  declare animationEasing: string;

  declare enterAnimation: 'none' | 'fade' | 'scale';

  declare stagger: number;

  declare staggerFrom: 'start' | 'end' | 'center';

  declare filter: string;

  declare filterPredicate:
    ((element: HTMLElement, index: number) => boolean) | null;

  declare sortBy: string;

  declare sortDirection: 'asc' | 'desc';

  declare reorderable: boolean;

  declare keyboardNavigation: boolean;

  declare reorderInstructions: string;

  declare visibilityThreshold: number;

  declare observeResize: boolean;

  declare breakpointSource: 'container' | 'viewport';

  declare removalStrategy: 'instant' | 'fade' | 'collapse';

  declare virtual: boolean;

  declare overscan: number;

  declare estimateSize: number;

  declare renderBudget: number;

  constructor() {
    super();
    this.animated = false;
    this.animationDuration = 300;
    this.animationEasing = 'cubic-bezier(0.2, 0, 0, 1)';
    this.enterAnimation = 'fade';
    this.stagger = 0;
    this.staggerFrom = 'start';
    this.filter = '';
    this.filterPredicate = null;
    this.sortBy = '';
    this.sortDirection = 'asc';
    this.reorderable = false;
    this.keyboardNavigation = true;
    this.reorderInstructions = '';
    this.visibilityThreshold = 0.1;
    this.observeResize = true;
    this.breakpointSource = 'container';
    this.removalStrategy = 'instant';
    this.virtual = false;
    this.overscan = 300;
    this.estimateSize = 120;
    this.renderBudget = 0;
  }

}
