import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarTileSource, WarImageMetadata, WarTile } from './image-tools.js';
import type { WarImageDiffSource, WarImageAlignment, WarImageChange, WarTextChange } from './compare-tools.js';
import { type WarImageComparerNote, type WarImageComparerView, HOME_VIEW as home } from './image-comparer-types.js';
import type { WarImageComparerResult } from './image-diff.js';
import { ImageComparerBaseRender } from './image-comparer-base-render.js';

/** Review, metadata, share and diagnostics properties of the image comparer. */
export abstract class ImageComparerBaseBehaviorProperties extends ImageComparerBaseRender {
  static override properties = {
    ...WarKitElement.properties,
    afterTiles: { attribute: false },

    showHistogram: { type: Boolean, attribute: 'show-histogram' },

    sampleColor: { type: Boolean, attribute: 'sample-color' },

    detect: {},

    beforeText: { attribute: 'before-text' },

    afterText: { attribute: 'after-text' },

    lightbox: { type: Boolean },

    open: { type: Boolean, reflect: true },

    diffSource: { attribute: false },

    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },

    alignment: { state: true },

    metadata: { state: true },

    loaded: { state: true },

    hist: { state: true },

    samples: { state: true },

    changes: { state: true },

    textChanges: { state: true },

    tileWindow: { state: true },

    notes: { attribute: false },

    annotating: { type: Boolean },

    result: { state: true },

    view: { state: true },

    dragging: { type: Boolean, reflect: true },

    broken: { state: true },

    pointerAt: { state: true },

    points: { state: true },

    hintGone: { state: true },
  };


  declare afterTiles: WarTileSource | null;

  declare showHistogram: boolean;

  /** Shows the colour of both images under the pointer. */
  declare sampleColor: boolean;

  /** `structural` draws boxes around added, removed and moved parts. */
  declare detect: '' | 'structural';

  /** Text of each side, from the host, for `textDiff`. */
  declare beforeText: string;

  declare afterText: string;

  /** Lets the comparer open as a modal lightbox. */
  declare lightbox: boolean;

  declare open: boolean;

  /** A difference image and score made elsewhere. */
  declare diffSource: WarImageDiffSource | null;

  declare diagnosticsPanel: boolean;

  declare private alignment:
    | (WarImageAlignment & { before: { x: number; y: number; scale: number } })
    | null;

  declare private metadata: Record<'before' | 'after', WarImageMetadata> | null;

  declare private loaded: Record<string, boolean>;

  declare private hist: Record<'before' | 'after', number[]> | null;

  declare private samples: { before: string; after: string } | null;

  declare private changes: WarImageChange[] | null;

  declare private textChanges: WarTextChange[] | null;

  declare private tileWindow: Record<
    'before' | 'after',
    { level: number; tiles: WarTile[] }
  > | null;

  declare notes: WarImageComparerNote[];

  declare annotating: boolean;

  /** Outcome of the last `compare()`. */
  declare result: WarImageComparerResult | null;

  declare private view: WarImageComparerView;

  declare dragging: boolean;

  declare private broken: Record<string, boolean>;

  declare private pointerAt: { x: number; y: number } | null;

  declare private points: [number, number][];

  declare private hintGone: boolean;

  /** Sets the default values of the behavior properties. @exception default-path */
  constructor() {
    super();
    this.afterTiles = null;
    this.showHistogram = false;
    this.sampleColor = false;
    this.detect = '';
    this.beforeText = '';
    this.afterText = '';
    this.lightbox = false;
    this.open = false;
    this.diffSource = null;
    this.diagnosticsPanel = false;
    this.alignment = null;
    this.metadata = null;
    this.loaded = {};
    this.hist = null;
    this.samples = null;
    this.changes = null;
    this.textChanges = null;
    this.tileWindow = null;
    this.notes = [];
    this.annotating = false;
    this.result = null;
    this.view = { ...home };
    this.dragging = false;
    this.broken = {};
    this.pointerAt = null;
    this.points = [];
    this.hintGone = false;
  }

}
