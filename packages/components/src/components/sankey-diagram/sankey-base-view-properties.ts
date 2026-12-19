import type { PropertyDeclarations } from 'lit';
import type { WarSankeyDiagramPercent } from './sankey-types.js';
import { SankeyBaseDraw } from './sankey-base-draw.js';

/** Label, flow, interaction and view properties of the sankey diagram. */
export abstract class SankeyBaseViewProperties extends SankeyBaseDraw {
  static override properties: PropertyDeclarations = {
    linkValues: { type: Boolean, attribute: 'link-values' },

    percent: { type: String },

    netFlow: { type: Boolean, attribute: 'net-flow' },

    rates: { type: Boolean },

    wrapLabels: { type: Boolean, attribute: 'wrap-labels' },

    fontSize: { type: Number, attribute: 'font-size' },

    borders: { type: Boolean },

    flow: { type: Boolean },

    compact: { type: Boolean },

    draggable: { type: Boolean },

    positions: { attribute: false },

    traceOnSelect: { type: Boolean, attribute: 'trace-on-select' },

    anomalies: { type: Boolean },

    annotations: { attribute: false },

    zoom: { type: Number },

    pan: { attribute: false },

    selectedLinks: { attribute: false },

    editVersion: { state: true },
  };


  declare linkValues: boolean;

  declare percent: WarSankeyDiagramPercent;

  /** Adds the difference between inflow and outflow to each label. */
  declare netFlow: boolean;

  /** Adds the share of the inflow that continues. */
  declare rates: boolean;

  declare wrapLabels: boolean;

  declare fontSize: number;

  declare borders: boolean;

  /** Animates dashes along the links. */
  declare flow: boolean;

  /** Smaller nodes and tighter padding for many nodes. */
  declare compact: boolean;

  declare draggable: boolean;

  /** Offset across the flow of nodes that were placed by hand. */
  declare positions: Record<string, number>;

  /** Highlights everything upstream and downstream of the activated node. */
  declare traceOnSelect: boolean;

  /** Outlines links whose value is far from the others. */
  declare anomalies: boolean;

  declare annotations: { key: string; text: string }[] | undefined;

  declare zoom: number;

  declare pan: [number, number];

  declare selectedLinks: string[];

  declare private editVersion: number;

  constructor() {
    super();
    this.linkValues = false;
    this.percent = 'none';
    this.netFlow = false;
    this.rates = false;
    this.wrapLabels = false;
    this.fontSize = 11;
    this.borders = false;
    this.flow = false;
    this.compact = false;
    this.draggable = false;
    this.positions = {};
    this.traceOnSelect = false;
    this.anomalies = false;
    this.zoom = 1;
    this.pan = [0, 0];
    this.selectedLinks = [];
    this.editVersion = 0;
  }

}
