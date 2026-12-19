import { WarKitElement } from '../../base/war-kit-element.js';
import { type WarGridSystemCell } from './grid-system-types.js';
import { GridSystemBaseRender } from './grid-system-base-render.js';

/** Mode, item, interaction and overflow properties of the grid system. */
export abstract class GridSystemBaseBehaviorProperties extends GridSystemBaseRender {
  static override properties = {
    ...WarKitElement.properties,
    orientationColumns: { type: Object, attribute: 'orientation-columns' },

    printColumns: { type: Number, attribute: 'print-columns' },

    debug: { type: Boolean },

    overlay: { type: Boolean },

    items: { type: Array },

    reorderable: { type: Boolean },

    resizableCells: { type: Boolean, attribute: 'resizable-cells' },

    animated: { type: Boolean },

    tooltips: { type: Boolean },

    overflow: { reflect: true },

    virtual: { type: Boolean, reflect: true },

    masonry: { type: Boolean, reflect: true },
  };


  declare orientationColumns: Record<string, number> | null;

  declare printColumns: number;

  declare debug: boolean;

  declare overlay: boolean;

  declare items: WarGridSystemCell[];

  declare reorderable: boolean;

  declare resizableCells: boolean;

  declare animated: boolean;

  declare tooltips: boolean;

  /** What a cell does with content wider than itself: `wrap`, `truncate` or `scroll`. */
  declare overflow: 'wrap' | 'truncate' | 'scroll';

  /** Cells outside the viewport skip rendering (content-visibility) while keeping their size and focus. */
  declare virtual: boolean;

  /** Cells of different heights are packed into columns; the document order is kept. */
  declare masonry: boolean;

  constructor() {
    super();
    this.orientationColumns = null;
    this.printColumns = 0;
    this.debug = false;
    this.overlay = false;
    this.items = [];
    this.reorderable = false;
    this.resizableCells = false;
    this.animated = false;
    this.tooltips = false;
    this.overflow = 'wrap';
    this.virtual = false;
    this.masonry = false;
  }

}
