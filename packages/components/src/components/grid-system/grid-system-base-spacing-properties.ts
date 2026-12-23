import { GridSystemBaseBehaviorProperties } from './grid-system-base-behavior-properties.js';

/** Gap, area, alignment and sizing properties of the grid system. */
export abstract class GridSystemBaseSpacingProperties extends GridSystemBaseBehaviorProperties {
  static override properties = {
    ...GridSystemBaseBehaviorProperties.properties,
    fluidGap: { type: Boolean, attribute: 'fluid-gap' },

    container: {},

    areas: { type: Array },

    dense: { type: Boolean },

    aspectRatio: { type: Number, attribute: 'aspect-ratio' },

    justify: {},

    align: {},

    equalHeight: { type: Boolean, attribute: 'equal-height' },

    subgrid: { type: Boolean, reflect: true },

    mode: {},

    stackBelow: { type: Number, attribute: 'stack-below' },

    containerQuery: { type: Boolean, attribute: 'container-query' },
  };


  declare fluidGap: boolean;

  declare container: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'fluid';

  declare areas: string[];

  declare dense: boolean;

  declare aspectRatio: number;

  declare justify: string;

  declare align: string;

  declare equalHeight: boolean;

  declare subgrid: boolean;

  declare mode: 'grid' | 'dashboard';

  declare stackBelow: number;

  declare containerQuery: boolean;

  constructor() {
    super();
    this.fluidGap = false;
    this.container = 'none';
    this.areas = [];
    this.dense = false;
    this.aspectRatio = 0;
    this.justify = '';
    this.align = '';
    this.equalHeight = true;
    this.subgrid = false;
    this.mode = 'grid';
    this.stackBelow = 0;
    this.containerQuery = true;
  }

}
