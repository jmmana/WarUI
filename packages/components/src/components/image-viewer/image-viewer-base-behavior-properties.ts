import { WarKitElement } from '../../base/war-kit-element.js';
import { type WarImageViewerShareInfo, type WarImageViewerNote, type WarImageViewerMark, type WarImageViewerView, HOME_VIEW as home } from './image-viewer-types.js';
import type { WarTileSource, WarTile } from './image-tools.js';
import 'lit';
import { ImageViewerBaseRender } from './image-viewer-base-render.js';

/** Marks, notes, metadata and diagnostics properties of the image viewer. */
export abstract class ImageViewerBaseBehaviorProperties extends ImageViewerBaseRender {
  static override properties = {
    ...WarKitElement.properties,
    shareInfo: { attribute: false },

    metadataFields: { attribute: 'metadata-fields' },

    hidePrivate: { type: Boolean, attribute: 'hide-private' },

    tiles: { attribute: false },

    editor: { type: Boolean },

    cropRatio: { attribute: 'crop-ratio' },

    straighten: { type: Number },

    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },

    metadata: { state: true },

    pixel: { state: true },

    edited: { state: true },

    duplicateGroups: { state: true },

    tileWindow: { state: true },

    notes: { attribute: false },

    marks: { attribute: false },

    broken: { state: true },

    ready: { type: Boolean, reflect: true },

    view: { state: true },

    menu: { state: true },
  };


  declare shareInfo: WarImageViewerShareInfo | null;

  /** Fields of the metadata list, such as `format size camera location`; empty hides the list. */
  declare metadataFields: string;

  /** Hides camera, time and location before sharing. */
  declare hidePrivate: boolean;

  /** A tiled picture; replaces the single image. */
  declare tiles: WarTileSource | null;

  declare editor: boolean;

  /** Ratio of the crop, such as `1` or `16/9`. */
  declare cropRatio: string;

  /** Straightening angle in degrees. */
  declare straighten: number;

  /** Local timings panel; off unless asked. */
  declare diagnosticsPanel: boolean;

  declare private metadata: [string, string][] | null;

  declare private pixel: {
    x: number;
    y: number;
    hex: string;
    css: string;
  } | null;

  declare private edited: { url: string; width: number; height: number } | null;

  declare private duplicateGroups: string[][] | null;

  declare private tileWindow: { level: number; tiles: WarTile[] } | null;

  /** Notes added by users, by image address. */
  declare notes: Record<string, WarImageViewerNote[]>;

  declare marks: Record<string, WarImageViewerMark>;

  declare private broken: Record<string, boolean>;

  declare ready: boolean;

  declare private view: WarImageViewerView;

  declare private menu: { x: number; y: number } | null;

  /** Sets the default values of the behavior properties. @exception default-path */
  constructor() {
    super();
    this.shareInfo = null;
    this.metadataFields = '';
    this.hidePrivate = false;
    this.tiles = null;
    this.editor = false;
    this.cropRatio = '1';
    this.straighten = 0;
    this.diagnosticsPanel = false;
    this.metadata = null;
    this.pixel = null;
    this.edited = null;
    this.duplicateGroups = null;
    this.tileWindow = null;
    this.notes = {};
    this.marks = {};
    this.broken = {};
    this.ready = false;
    this.view = { ...home };
    this.menu = null;
  }

}
