import { MasonryBaseBehaviorProperties } from './masonry-base-behavior-properties.js';

/** Responsive, print, data saver and spring properties of the masonry. */
export abstract class MasonryBaseResponsiveProperties extends MasonryBaseBehaviorProperties {
  static override properties = {
    ...MasonryBaseBehaviorProperties.properties,
    columnsPortrait: { type: Number, attribute: 'columns-portrait' },

    columnsLandscape: { type: Number, attribute: 'columns-landscape' },

    collapseBelow: { type: Number, attribute: 'collapse-below' },

    overflowMode: { attribute: 'overflow-mode' },

    safeArea: { type: Boolean, attribute: 'safe-area', reflect: true },

    safeAreaPadding: { type: Number, attribute: 'safe-area-padding' },

    printColumns: { type: Number, attribute: 'print-columns' },

    printTokens: { attribute: false },

    dataSaver: { attribute: 'data-saver' },

    preferReducedData: { type: Boolean, attribute: 'prefer-reduced-data' },

    useVisualViewport: { type: Boolean, attribute: 'use-visual-viewport' },

    snapToPixels: { type: Boolean, attribute: 'snap-to-pixels' },

    noJsFallback: { type: Boolean, attribute: 'no-js-fallback', reflect: true },

    ssrColumns: { type: Number, attribute: 'ssr-columns', reflect: true },

    preset: { attribute: 'preset' },

    spring: { type: Boolean },

    stiffness: { type: Number },

    damping: { type: Number },

    mass: { type: Number },

    motionFromTokens: { type: Boolean, attribute: 'motion-from-tokens' },
  };


  declare columnsPortrait: number;

  declare columnsLandscape: number;

  declare collapseBelow: number;

  declare overflowMode: 'hide' | 'show';

  declare safeArea: boolean;

  declare safeAreaPadding: number;

  declare printColumns: number;

  declare printTokens: Record<string, string> | null;

  declare dataSaver: 'auto' | 'on' | 'off';

  declare preferReducedData: boolean;

  declare useVisualViewport: boolean;

  declare snapToPixels: boolean;

  declare noJsFallback: boolean;

  declare ssrColumns: number;

  declare preset: string;

  declare spring: boolean;

  declare stiffness: number;

  declare damping: number;

  declare mass: number;

  declare motionFromTokens: boolean;

  constructor() {
    super();
    this.columnsPortrait = 0;
    this.columnsLandscape = 0;
    this.collapseBelow = 0;
    this.overflowMode = 'hide';
    this.safeArea = false;
    this.safeAreaPadding = 0;
    this.printColumns = 0;
    this.printTokens = null;
    this.dataSaver = 'auto';
    this.preferReducedData = true;
    this.useVisualViewport = false;
    this.snapToPixels = false;
    this.noJsFallback = false;
    this.ssrColumns = 0;
    this.preset = '';
    this.spring = false;
    this.stiffness = 170;
    this.damping = 20;
    this.mass = 1;
    this.motionFromTokens = false;
  }

}
