import { OrgBaseApi } from './org-base-api.js';
import { field } from '../chart-kit/chart-element.js';
import { type WarOrgChartChildLayout, type WarOrgChartOrientation } from './org-layout.js';
import type { WarOrgChartLink, WarOrgChartRule } from './org-types.js';
import { node, top } from './org-nodes.js';
import { relations } from './org-analytics.js';
import { lines } from './org-cards.js';

/** Propiedades reactivas de campos de datos, filtros, orden, jerarquía y agrupación de `WarOrgChart`. */
export class OrgBaseDataProperties extends OrgBaseApi {
  static override properties = {
    ...OrgBaseApi.properties,
    idField: { type: String, attribute: 'id-field' },
    parentField: { type: String, attribute: 'parent-field' },
    titleField: { type: String, attribute: 'title-field' },
    photoField: { type: String, attribute: 'photo-field' },
    badgeField: { type: String, attribute: 'badge-field' },
    vacantField: { type: String, attribute: 'vacant-field' },
    tagsField: { type: String, attribute: 'tags-field' },
    hasChildrenField: { type: String, attribute: 'has-children-field' },
    rollupField: { type: String, attribute: 'rollup-field' },
    colorBy: { type: String, attribute: 'color-by' },
    keyFn: { attribute: false },
    virtualRoot: { type: String, attribute: 'virtual-root' },
    links: { attribute: false },
    fields: { attribute: false },
    nodeTemplate: { attribute: false },
    loadChildren: { attribute: false },
    highlightRules: { attribute: false },
    layoutOverride: { attribute: false },
    levelNames: { attribute: false },
    orientation: { type: String, reflect: true },
    siblingGap: { type: Number, attribute: 'sibling-gap' },
    levelGap: { type: Number, attribute: 'level-gap' },
    nodeWidth: { type: Number, attribute: 'node-width' },
    nodeHeight: { type: Number, attribute: 'node-height' },
    sizeMode: { type: String, attribute: 'size-mode' },
  };

  declare idField: string;

  declare parentField: string;

  declare titleField: string;

  declare photoField: string;

  declare badgeField: string;

  /** Records whose value here is true are open positions. */
  declare vacantField: string;

  declare tagsField: string;

  /** Records with a true value here have branches to load. */
  declare hasChildrenField: string;

  /** Number field summed over each branch, shown instead of the head count. */
  declare rollupField: string;

  /** Field whose value picks the colour and the legend entry. */
  declare colorBy: string;

  declare keyFn: ((record: unknown, index: number) => string) | undefined;

  /** Adds one shared parent over all top level records. */
  declare virtualRoot: string;

  /** Secondary relations drawn as dashed lines. */
  declare links: WarOrgChartLink[] | undefined;

  /** Extra fields shown on each node, one per line. */
  declare fields: string[] | undefined;

  declare nodeTemplate: ((record: unknown) => string[]) | undefined;

  declare loadChildren: ((record: unknown) => Promise<unknown[]>) | undefined;

  declare highlightRules: WarOrgChartRule[] | undefined;

  declare layoutOverride: Record<string, WarOrgChartChildLayout> | undefined;

  declare levelNames: string[] | undefined;

  declare orientation: WarOrgChartOrientation;

  declare siblingGap: number;

  declare levelGap: number;

  declare nodeWidth: number;

  declare nodeHeight: number;

  declare sizeMode: 'fixed' | 'content';

  constructor() {
    super();
    this.idField = 'id';
    this.parentField = 'parent';
    this.titleField = 'title';
    this.photoField = '';
    this.badgeField = '';
    this.vacantField = '';
    this.tagsField = '';
    this.hasChildrenField = '';
    this.rollupField = '';
    this.colorBy = '';
    this.virtualRoot = '';
    this.orientation = 'top-down';
    this.siblingGap = 20;
    this.levelGap = 44;
    this.nodeWidth = 168;
    this.nodeHeight = 64;
    this.sizeMode = 'fixed';
  }
}
