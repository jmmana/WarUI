import type { WarMasonryItemData } from './masonry-types.js';
import { MasonryBaseMotionProperties } from './masonry-base-motion-properties.js';

/** Columns, gap, sizing and item properties of the masonry. */
export abstract class MasonryBaseLayoutProperties extends MasonryBaseMotionProperties {
  static override properties = {
    ...MasonryBaseMotionProperties.properties,
    columns: { type: Number },

    breakpoints: { type: Object },

    minColumnWidth: { type: Number, attribute: 'min-column-width' },

    maxColumnWidth: { type: Number, attribute: 'max-column-width' },

    maxColumns: { type: Number, attribute: 'max-columns' },

    gap: { type: Number },

    columnGap: { attribute: 'column-gap' },

    rowGap: { attribute: 'row-gap' },

    fluidGap: { type: Boolean, attribute: 'fluid-gap' },

    gapMin: { type: Number, attribute: 'gap-min' },

    gapMax: { type: Number, attribute: 'gap-max' },

    orientation: { reflect: true },

    height: { type: Number },

    preserveOrder: { type: Boolean, attribute: 'preserve-order' },

    tolerance: { type: Number },

    packSeed: { type: Number, attribute: 'pack-seed' },

    items: { type: Array },

    itemKey: { attribute: 'item-key' },

    renderItem: { attribute: false },

    itemRole: { attribute: 'item-role' },
  };



  declare columns: number;

  declare breakpoints: Record<string, number> | null;

  declare minColumnWidth: number;

  declare maxColumnWidth: number;

  declare maxColumns: number;

  declare gap: number;

  declare columnGap: string;

  declare rowGap: string;

  declare fluidGap: boolean;

  declare gapMin: number;

  declare gapMax: number;

  declare orientation: 'vertical' | 'horizontal';

  declare height: number;

  declare preserveOrder: boolean;

  declare tolerance: number;

  declare packSeed: number;

  declare items: WarMasonryItemData[];

  declare itemKey: string;

  declare renderItem: ((item: WarMasonryItemData) => unknown) | null;

  declare itemRole: string;

  constructor() {
    super();
    this.columns = 3;
    this.breakpoints = null;
    this.minColumnWidth = 0;
    this.maxColumnWidth = 0;
    this.maxColumns = 0;
    this.gap = 16;
    this.columnGap = '';
    this.rowGap = '';
    this.fluidGap = false;
    this.gapMin = 8;
    this.gapMax = 32;
    this.orientation = 'vertical';
    this.height = 360;
    this.preserveOrder = false;
    this.tolerance = 0;
    this.packSeed = 0;
    this.items = [];
    this.itemKey = 'id';
    this.renderItem = null;
    this.itemRole = 'listitem';
  }

}
