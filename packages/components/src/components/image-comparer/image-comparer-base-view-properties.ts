import type { WarImageComparerArea } from './image-diff.js';
import type { WarImageComparerPair } from './image-comparer-types.js';
import type { WarTileSource } from './image-tools.js';
import { ImageComparerBaseBehaviorProperties } from './image-comparer-base-behavior-properties.js';

/** Zoom, overlay, analysis and tool properties of the image comparer. */
export abstract class ImageComparerBaseViewProperties extends ImageComparerBaseBehaviorProperties {
  static override properties = {
    ...ImageComparerBaseBehaviorProperties.properties,
    ratio: {},

    offsetX: { type: Number, attribute: 'offset-x' },

    offsetY: { type: Number, attribute: 'offset-y' },

    scale: { type: Number },

    adjust: {},

    lazy: { type: Boolean },

    fallback: {},

    video: { type: Boolean },

    tools: {},

    ruler: { type: Boolean },

    measure: { type: Boolean },

    crosshair: { type: Boolean },

    minimap: { type: Boolean },

    threshold: { type: Number },

    tolerance: { type: Number },

    ignore: { attribute: false },

    heatColor: { attribute: 'heat-color' },

    heatOpacity: { type: Number, attribute: 'heat-opacity' },

    pairs: { attribute: false },

    index: { type: Number },

    thumbnails: { type: Boolean },

    review: { type: Boolean },

    respectOrientation: { type: Boolean, attribute: 'respect-orientation' },

    showMetadata: { type: Boolean, attribute: 'show-metadata' },

    placeholder: {},

    beforePlaceholder: { attribute: 'before-placeholder' },

    afterPlaceholder: { attribute: 'after-placeholder' },

    beforeTiles: { attribute: false },
  };


  declare ratio: string;

  /** Moves and scales the second image to line it up. */
  declare offsetX: number;

  declare offsetY: number;

  declare scale: number;

  declare adjust: string;

  declare lazy: boolean;

  declare fallback: string;

  declare video: boolean;

  declare tools: string;

  declare ruler: boolean;

  declare measure: boolean;

  declare crosshair: boolean;

  declare minimap: boolean;

  declare threshold: number;

  declare tolerance: number;

  declare ignore: WarImageComparerArea[];

  declare heatColor: string;

  declare heatOpacity: number;

  declare pairs: WarImageComparerPair[];

  declare index: number;

  declare thumbnails: boolean;

  declare review: boolean;

  /** Shows photos upright by their stored orientation; false shows them as stored. */
  declare respectOrientation: boolean;

  /** Lists size, format, camera and date of each side. */
  declare showMetadata: boolean;

  /** Colour or CSS background shown while an image loads. */
  declare placeholder: string;

  declare beforePlaceholder: string;

  declare afterPlaceholder: string;

  /** Tiled sources; replace the single image of that side and share the zoom. */
  declare beforeTiles: WarTileSource | null;

  constructor() {
    super();
    this.ratio = '';
    this.offsetX = 0;
    this.offsetY = 0;
    this.scale = 1;
    this.adjust = '';
    this.lazy = false;
    this.fallback = '';
    this.video = false;
    this.tools = '';
    this.ruler = false;
    this.measure = false;
    this.crosshair = false;
    this.minimap = false;
    this.threshold = 0.05;
    this.tolerance = 0;
    this.ignore = [];
    this.heatColor = '';
    this.heatOpacity = 0.5;
    this.pairs = [];
    this.index = 0;
    this.thumbnails = false;
    this.review = false;
    this.respectOrientation = true;
    this.showMetadata = false;
    this.placeholder = '';
    this.beforePlaceholder = '';
    this.afterPlaceholder = '';
    this.beforeTiles = null;
  }

}
