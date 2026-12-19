import type { WarImageViewerPermissions } from './image-viewer-types.js';
import { ImageViewerBaseBehaviorProperties } from './image-viewer-base-behavior-properties.js';

/** Slideshow, tool, permission and format properties of the image viewer. */
export abstract class ImageViewerBaseToolProperties extends ImageViewerBaseBehaviorProperties {
  static override properties = {
    ...ImageViewerBaseBehaviorProperties.properties,
    preload: { type: Number },

    hashKey: { attribute: 'hash-key' },

    filter: {},

    sort: {},

    album: {},

    toolbar: {},

    tools: {},

    info: { type: Boolean },

    watermark: {},

    contextMenu: { type: Boolean, attribute: 'context-menu' },

    mode: { reflect: true },

    open: { type: Boolean, reflect: true },

    editable: { type: Boolean },

    annotating: { type: Boolean, reflect: true },

    adjust: {},

    protect: { type: Boolean },

    respectOrientation: { type: Boolean, attribute: 'respect-orientation' },

    inspector: { type: Boolean },

    pixelGrid: { type: Boolean, attribute: 'pixel-grid' },

    permissions: { attribute: false },
  };


  declare preload: number;

  /** Keeps the position in the URL hash under this key. */
  declare hashKey: string;

  declare filter: string;

  declare sort: '' | 'name' | 'date' | 'rating';

  declare album: string;

  declare toolbar: 'top' | 'bottom' | 'none';

  declare tools: string;

  declare info: boolean;

  declare watermark: string;

  declare contextMenu: boolean;

  declare mode: 'inline' | 'lightbox' | 'page';

  declare open: boolean;

  /** Lets users mark, reorder, add and delete. */
  declare editable: boolean;

  declare annotating: boolean;

  /** CSS filter, such as `brightness(1.2)`. */
  declare adjust: string;

  declare protect: boolean;

  /** Shows photos upright using their stored orientation; false shows them as stored. */
  declare respectOrientation: boolean;

  /** Shows coordinates and colour under the pointer. */
  declare inspector: boolean;

  /** Draws a pixel grid when the picture is enlarged past 8 screen pixels per pixel. */
  declare pixelGrid: boolean;

  declare permissions: WarImageViewerPermissions | null;

  constructor() {
    super();
    this.preload = 1;
    this.hashKey = '';
    this.filter = '';
    this.sort = '';
    this.album = '';
    this.toolbar = 'bottom';
    this.tools = 'previous next zoom-out zoom-in fit rotate';
    this.info = false;
    this.watermark = '';
    this.contextMenu = false;
    this.mode = 'inline';
    this.open = false;
    this.editable = false;
    this.annotating = false;
    this.adjust = '';
    this.protect = false;
    this.respectOrientation = true;
    this.inspector = false;
    this.pixelGrid = false;
    this.permissions = null;
  }

}
