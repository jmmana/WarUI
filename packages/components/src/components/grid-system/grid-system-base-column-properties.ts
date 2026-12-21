import { type WarGridSystemBreakpoints, defaultBreakpoints } from './grid-system-model.js';
import { GridSystemBaseSpacingProperties } from './grid-system-base-spacing-properties.js';

/** Column, breakpoint and template properties of the grid system. */
export abstract class GridSystemBaseColumnProperties extends GridSystemBaseSpacingProperties {
  static override properties = {
    ...GridSystemBaseSpacingProperties.properties,
    columns: { type: Number },

    columnsAt: { type: Object, attribute: 'columns-at' },

    breakpoints: { type: Object },

    template: {},

    minColumnWidth: { type: Number, attribute: 'min-column-width' },

    fit: {},

    rows: {},

    autoRows: { attribute: 'auto-rows' },

    gap: {},

    rowGap: { attribute: 'row-gap' },

    columnGap: { attribute: 'column-gap' },
  };



  declare columns: number;

  declare columnsAt: Record<string, number> | null;

  declare breakpoints: WarGridSystemBreakpoints;

  declare template: string;

  declare minColumnWidth: number;

  declare fit: 'auto-fit' | 'auto-fill';

  declare rows: string;

  declare autoRows: string;

  declare gap: string;

  declare rowGap: string;

  declare columnGap: string;

  /** Sets the default values of the column properties. @exception default-path */
  constructor() {
    super();
    this.columns = 12;
    this.columnsAt = null;
    this.breakpoints = { ...defaultBreakpoints };
    this.template = '';
    this.minColumnWidth = 0;
    this.fit = 'auto-fit';
    this.rows = '';
    this.autoRows = '';
    this.gap = '';
    this.rowGap = '';
    this.columnGap = '';
  }

}
