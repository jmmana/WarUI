import type { DashboardItem, WarDashboardBreakpoint } from './dashboard-layout-types.js';
import { DashboardLayoutBaseBehaviorProperties } from './dashboard-layout-base-behavior-properties.js';

/** Items, layouts, breakpoints, columns and sizing properties of the dashboard layout. */
export abstract class DashboardLayoutBaseGridProperties extends DashboardLayoutBaseBehaviorProperties {
  static override properties = {
    ...DashboardLayoutBaseBehaviorProperties.properties,
    items: { type: Array },

    maxHeaderActions: { type: Number, attribute: 'max-header-actions' },

    layouts: { type: Object },

    breakpoints: { type: Array },

    columns: { type: Object },

    baseColumns: { type: Number, attribute: 'base-columns' },

    rowHeight: { type: Object, attribute: 'row-height' },

    gap: { type: Object },

    padding: { type: Number },

    sizingMode: { attribute: 'sizing-mode' },

    containerWidth: { type: Number, attribute: 'container-width' },

    forceBreakpoint: { attribute: 'force-breakpoint' },

    initialBreakpoint: { attribute: 'initial-breakpoint' },
  };



  declare items: DashboardItem[];

  declare maxHeaderActions: number | undefined;

  declare layouts: Record<string, DashboardItem[]> | null;

  declare breakpoints: WarDashboardBreakpoint[] | null;

  declare columns: number | Record<string, number> | null;

  declare baseColumns: number;

  declare rowHeight: number | Record<string, number>;

  declare gap: number | Record<string, number>;

  declare padding: number;

  declare sizingMode: 'container' | 'viewport';

  declare containerWidth: number;

  declare forceBreakpoint: string;

  declare initialBreakpoint: string;

  constructor() {
    super();
    this.items = [];
    this.layouts = null;
    this.breakpoints = null;
    this.columns = null;
    this.baseColumns = 12;
    this.rowHeight = 60;
    this.gap = 8;
    this.padding = 0;
    this.sizingMode = 'container';
    this.containerWidth = 0;
    this.forceBreakpoint = '';
    this.initialBreakpoint = '';
  }

}
