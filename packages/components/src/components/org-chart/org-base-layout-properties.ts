import { OrgBaseDataProperties } from './org-base-data-properties.js';
import { type WarOrgChartChildLayout, type WarOrgChartParentAlign } from './org-layout.js';
import type { WarOrgChartConnectorStyle, WarOrgChartShape, WarOrgChartFilterMode } from './org-types.js';
import { direct } from './org-nodes.js';
import { fit } from './org-mutations.js';
import { card } from './org-cards.js';

/** Propiedades reactivas de orientación, diseño de hijos, geometría, LOD, bandas y conectores de `WarOrgChart`. */
export class OrgBaseLayoutProperties extends OrgBaseDataProperties {
  static override properties = {
    ...OrgBaseDataProperties.properties,
    childLayout: { type: String, attribute: 'child-layout' },
    parentAlign: { type: String, attribute: 'parent-align' },
    connectorStyle: { type: String, attribute: 'connector-style' },
    shape: { type: String },
    levelBands: { type: Boolean, attribute: 'level-bands' },
    animated: { type: Boolean },
    autoFit: { type: Boolean, attribute: 'auto-fit' },
    lod: { type: Boolean },
    lodThresholds: { attribute: false },
    expandButton: { type: Boolean, attribute: 'expand-button' },
    showCount: { type: Boolean, attribute: 'show-count' },
    avatarStack: { type: Boolean, attribute: 'avatar-stack' },
    collapsed: { attribute: false },
    depth: { type: Number },
    rootId: { type: String, attribute: 'root-id' },
    zoom: { type: Number },
    pan: { attribute: false },
    controls: { type: Boolean },
    minimap: { type: Boolean },
    breadcrumbs: { type: Boolean },
    draggable: { type: Boolean },
    spanLimits: { attribute: false },
    tagFilter: { type: String, attribute: 'tag-filter' },
    filters: { attribute: false },
    filterMode: { type: String, attribute: 'filter-mode' },
  };

  declare childLayout: WarOrgChartChildLayout;

  declare parentAlign: WarOrgChartParentAlign;

  declare connectorStyle: WarOrgChartConnectorStyle;

  declare shape: WarOrgChartShape;

  declare levelBands: boolean;

  declare animated: boolean;

  declare autoFit: boolean;

  /** Drops detail from the nodes as the chart is zoomed out. */
  declare lod: boolean;

  declare lodThresholds: [number, number];

  declare expandButton: boolean;

  declare showCount: boolean;

  declare avatarStack: boolean;

  declare collapsed: string[];

  /** Shows this many levels; 0 shows all. */
  declare depth: number;

  declare rootId: string;

  declare zoom: number;

  declare pan: [number, number];

  declare controls: boolean;

  declare minimap: boolean;

  declare breadcrumbs: boolean;

  declare draggable: boolean;

  /** Fewest and most direct reports before a manager is flagged. */
  declare spanLimits: [number, number] | undefined;

  declare tagFilter: string;

  declare filters: Record<string, unknown> | undefined;

  declare filterMode: WarOrgChartFilterMode;

  constructor() {
    super();
    this.childLayout = 'row';
    this.parentAlign = 'center';
    this.connectorStyle = 'elbow';
    this.shape = 'card';
    this.levelBands = false;
    this.animated = false;
    this.autoFit = false;
    this.lod = false;
    this.lodThresholds = [0.6, 0.35];
    this.expandButton = true;
    this.showCount = true;
    this.avatarStack = false;
    this.collapsed = [];
    this.depth = 0;
    this.rootId = '';
    this.zoom = 1;
    this.pan = [0, 0];
    this.controls = false;
    this.minimap = false;
    this.breadcrumbs = false;
    this.draggable = false;
    this.tagFilter = '';
    this.filterMode = 'dim';
  }
}
