import { HierarchyElementBaseBehavior } from './hierarchy-element-base-behavior.js';
import { type PropertyDeclarations } from 'lit';
import { field } from './chart-element.js';
import type { WarHierarchyColorMode, WarHierarchyLabels, WarHierarchyNote } from './hierarchy-element-types.js';
import { top } from './hierarchy-element-navigation.js';

/** Propiedades reactivas y valores iniciales de `WarHierarchyElement`. */
export abstract class HierarchyElementBaseProperties extends HierarchyElementBaseBehavior {
  static override properties: PropertyDeclarations = {
    idField: { type: String, attribute: 'id-field' },
    parentField: { type: String, attribute: 'parent-field' },
    groupBy: { attribute: false },
    branchValue: { type: String, attribute: 'branch-value' },
    maxDepth: { type: Number, attribute: 'max-depth' },
    rootKey: { type: String, attribute: 'root-key' },
    otherBelow: { type: Number, attribute: 'other-below' },
    colorMode: { type: String, attribute: 'color-mode' },
    categoryField: { type: String, attribute: 'category-field' },
    measureField: { type: String, attribute: 'measure-field' },
    scaleColors: { attribute: false },
    midpoint: { type: Number },
    targetField: { type: String, attribute: 'target-field' },
    imageField: { type: String, attribute: 'image-field' },
    labels: { type: String },
    search: { type: String },
    minValue: { type: Number, attribute: 'min-value' },
    categories: { attribute: false },
    collapsedKeys: { attribute: false },
    emphasis: { attribute: false },
    notes: { attribute: false },
    anomaly: { type: Number },
    zoomOnClick: { type: Boolean, attribute: 'zoom-on-click' },
    zoomable: { type: Boolean },
    zoom: { type: Number },
    panX: { type: Number },
    panY: { type: Number },
    topList: { type: Number, attribute: 'top-list' },
    insights: { type: Boolean },
    details: { type: Boolean },
    lineage: { type: Boolean },
    borderWidth: { type: Number, attribute: 'border-width' },
    shadow: { type: Boolean },
    edits: { state: true },
  };

  declare idField: string;

  declare parentField: string;

  /** Columns that group flat table rows into a tree. */
  declare groupBy: string[] | undefined;

  declare branchValue: 'sum' | 'own';

  /** Levels drawn below the root; 0 draws all. */
  declare maxDepth: number;

  /** Node drawn as the whole chart. */
  declare rootKey: string;

  /** Siblings under this percentage are merged. */
  declare otherBelow: number;

  declare colorMode: WarHierarchyColorMode;

  declare categoryField: string;

  /** Second measure that drives colour in `scale` mode. */
  declare measureField: string;

  /** Two colours, or three around `midpoint`. */
  declare scaleColors: string[] | undefined;

  declare midpoint: number | undefined;

  declare targetField: string;

  declare imageField: string;

  declare labels: WarHierarchyLabels;

  /** Fades the nodes whose label does not contain the text. */
  declare search: string;

  declare minValue: number;

  declare categories: string[] | undefined;

  declare collapsedKeys: string[];

  declare emphasis: string[];

  declare notes: WarHierarchyNote[] | undefined;

  /** Flags leaves this many standard deviations from their siblings. */
  declare anomaly: number;

  declare zoomOnClick: boolean;

  /** Wheel, drag and pinch move the drawing. */
  declare zoomable: boolean;

  declare zoom: number;

  declare panX: number;

  declare panY: number;

  /** Lists the largest leaves under the chart. */
  declare topList: number;

  declare insights: boolean;

  declare details: boolean;

  /** Shows the ancestors of the hovered node. */
  declare lineage: boolean;

  declare borderWidth: number;

  declare shadow: boolean;

  declare private edits: Map<string, number>;

  constructor() {
    super();
    this.idField = 'id';
    this.parentField = 'parent';
    this.branchValue = 'sum';
    this.maxDepth = 0;
    this.rootKey = '';
    this.otherBelow = 0;
    this.colorMode = 'branch';
    this.categoryField = 'category';
    this.measureField = '';
    this.targetField = 'target';
    this.imageField = '';
    this.labels = 'name';
    this.search = '';
    this.minValue = 0;
    this.collapsedKeys = [];
    this.emphasis = [];
    this.anomaly = 0;
    this.zoomOnClick = false;
    this.zoomable = false;
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.topList = 0;
    this.insights = false;
    this.details = false;
    this.lineage = false;
    this.borderWidth = 1;
    this.shadow = false;
    this.edits = new Map();
  }
}
