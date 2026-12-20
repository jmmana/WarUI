import type { PropertyDeclarations } from 'lit';
import type { WarSankeyDiagramNode, WarSankeyDiagramOrientation, WarSankeyDiagramLinkColor, WarSankeyDiagramLabels } from './sankey-types.js';
import type { WarSankeyDiagramAlign } from './sankey-layout.js';
import { SankeyBaseViewProperties } from './sankey-base-view-properties.js';

/** Data, layout and link properties of the sankey diagram. */
export abstract class SankeyBaseDataProperties extends SankeyBaseViewProperties {
  static override properties: PropertyDeclarations = {
    nodes: { attribute: false },

    sourceField: { type: String, attribute: 'source-field' },

    targetField: { type: String, attribute: 'target-field' },

    groupField: { type: String, attribute: 'group-field' },

    mergeParallel: { type: Boolean, attribute: 'merge-parallel' },

    collapsed: { attribute: false },

    expandable: { type: Boolean },

    brush: { type: Boolean },

    minValue: { type: Number, attribute: 'min-value' },

    align: { type: String },

    orientation: { type: String, reflect: true },

    nodeWidth: { type: Number, attribute: 'node-width' },

    nodePadding: { type: Number, attribute: 'node-padding' },

    iterations: { type: Number },

    curvature: { type: Number },

    linkColor: { type: String, attribute: 'link-color' },

    linkOpacity: { type: Number, attribute: 'link-opacity' },

    labels: { type: String },

    nodeValues: { type: Boolean, attribute: 'node-values' },
  };



  /** Node records with a name, colour, group or any field of your own. */
  declare nodes: WarSankeyDiagramNode[] | undefined;

  declare sourceField: string;

  declare targetField: string;

  /** Node field whose value picks the colour and legend entry. */
  declare groupField: string;

  /** Adds the values of links with the same two ends. */
  declare mergeParallel: boolean;

  /** Groups drawn as one node each; flows inside a group are hidden. */
  declare collapsed: string[];

  /** A collapsed group opens when its node is activated. */
  declare expandable: boolean;

  /** Enables range selection with selectRange(). */
  declare brush: boolean;

  /** Links with a smaller value are left out. */
  declare minValue: number;

  declare align: WarSankeyDiagramAlign;

  declare orientation: WarSankeyDiagramOrientation;

  declare nodeWidth: number;

  declare nodePadding: number;

  /** Passes that move nodes towards their neighbours to reduce crossings. */
  declare iterations: number;

  /** How far the ribbons stay straight before bending, from 0 to 1. */
  declare curvature: number;

  declare linkColor: WarSankeyDiagramLinkColor;

  declare linkOpacity: number;

  declare labels: WarSankeyDiagramLabels;

  declare nodeValues: boolean;

  constructor() {
    super();
    this.sourceField = 'source';
    this.targetField = 'target';
    this.groupField = 'group';
    this.mergeParallel = false;
    this.collapsed = [];
    this.expandable = false;
    this.brush = false;
    this.minValue = 0;
    this.align = 'justify';
    this.orientation = 'horizontal';
    this.nodeWidth = 14;
    this.nodePadding = 14;
    this.iterations = 8;
    this.curvature = 0.5;
    this.linkColor = 'source';
    this.linkOpacity = 0.4;
    this.labels = 'outside';
    this.nodeValues = false;
  }

}
