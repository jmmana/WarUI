import type { WarImageViewerItem } from './image-viewer-types.js';
import { ImageViewerBaseToolProperties } from './image-viewer-base-tool-properties.js';

/** Items, fit, zoom and appearance properties of the image viewer. */
export abstract class ImageViewerBaseItemProperties extends ImageViewerBaseToolProperties {
  static override properties = {
    ...ImageViewerBaseToolProperties.properties,
    items: { attribute: false },

    index: { type: Number, reflect: true },

    fit: { reflect: true },

    background: {},

    framed: { type: Boolean, reflect: true },

    ratio: {},

    ambient: { type: Boolean },

    rendering: {},

    zoom: { type: Number },

    minZoom: { type: Number, attribute: 'min-zoom' },

    maxZoom: { type: Number, attribute: 'max-zoom' },

    zoomLevels: { attribute: 'zoom-levels' },

    keepView: { type: Boolean, attribute: 'keep-view' },

    minimap: { type: Boolean },

    transition: { reflect: true },

    loop: { type: Boolean },

    thumbnails: { type: Boolean },

    grid: { type: Boolean },

    playing: { type: Boolean, reflect: true },

    interval: { type: Number },
  };



  declare items: WarImageViewerItem[];

  declare index: number;

  declare fit: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';

  declare background: string;

  declare framed: boolean;

  /** Reserves space, such as `16/9`. */
  declare ratio: string;

  declare ambient: boolean;

  declare rendering: 'auto' | 'pixelated';

  declare zoom: number;

  declare minZoom: number;

  declare maxZoom: number;

  declare zoomLevels: string;

  declare keepView: boolean;

  declare minimap: boolean;

  declare transition: '' | 'fade' | 'slide';

  declare loop: boolean;

  declare thumbnails: boolean;

  declare grid: boolean;

  declare playing: boolean;

  declare interval: number;

  constructor() {
    super();
    this.items = [];
    this.index = 0;
    this.fit = 'contain';
    this.background = '';
    this.framed = false;
    this.ratio = '';
    this.ambient = false;
    this.rendering = 'auto';
    this.zoom = 1;
    this.minZoom = 1;
    this.maxZoom = 8;
    this.zoomLevels = '1 1.5 2 3 4 6 8';
    this.keepView = false;
    this.minimap = false;
    this.transition = '';
    this.loop = false;
    this.thumbnails = false;
    this.grid = false;
    this.playing = false;
    this.interval = 3000;
  }

}
