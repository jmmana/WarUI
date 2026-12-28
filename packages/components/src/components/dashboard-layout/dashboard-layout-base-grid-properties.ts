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

    transitionDuration: { type: Number, attribute: 'transition-duration' },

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

  private durationSet: number | undefined;

  /** Milliseconds of a panel move; unset takes `--war-dash-duration-reflow`. @default 200 */
  get transitionDuration(): number {
    return this.durationSet ?? 200;
  }

  set transitionDuration(value: number) {
    this.durationSet = value ?? undefined;
  }

  private gapSet: number | Record<string, number> | undefined;

  /** Pixels between panels, per breakpoint; unset takes `--war-dash-gap-column` and `-row`. @default 8 */
  get gap(): number | Record<string, number> {
    return this.gapSet ?? 8;
  }

  set gap(value: number | Record<string, number>) {
    this.gapSet = value ?? undefined;
  }

  private paddingSet: number | undefined;

  /** Pixels around the grid; unset takes `--war-dash-padding-outer`. @default 0 */
  get padding(): number {
    return this.paddingSet ?? 0;
  }

  set padding(value: number) {
    this.paddingSet = value ?? undefined;
  }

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
    this.sizingMode = 'container';
    this.containerWidth = 0;
    this.forceBreakpoint = '';
    this.initialBreakpoint = '';
  }

}
