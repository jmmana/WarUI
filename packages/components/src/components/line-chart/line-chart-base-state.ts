import type { LineChartHost } from './line-chart-host.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  createChartUid,
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
} from './line-chart-constants.js';
import type { Resolved, LineIssue } from './line-chart-core-types.js';
import type { LineShaped } from './line-chart-data.js';
import type { LineMarkerPos } from './line-chart-marker-core.js';
import { WarTableExportElement } from '../../base/war-table-export-element.js';

/** Holds the private state, the option getters and the counters of the line chart. */
export class LineChartStateBase extends WarTableExportElement {
  private markPos: LineMarkerPos[] = [];

  private readonly localize = new LocalizeController(this);

  /** @internal */
  resolved: Resolved = {
    categories: [],
    series: [],
    issues: [],
    parses: 0,
  };

  private version = 0;

  private observer: ResizeObserver | undefined;

  private lastInput: unknown;

  private lastVersion: unknown;

  private isResolveForced = false;

  private isDataPending = false;

  /** True once the chart has drawn, so server markup is no longer on screen. */
  private isPainted = false;

  private readonly failedParts = new Set<string>();

  private readonly partLoads = new Set<Promise<void>>();

  private readonly uid = createChartUid();

  private visibilityBefore: Set<string> | undefined;

  private sourceToken = 0;

  private shaped: LineShaped | undefined;

  private pending: unknown[] | undefined;

  private pendingTimer: ReturnType<typeof setTimeout> | undefined;

  private shown = '';

  /** How many times the data was parsed since it last changed. */
  get parseCount(): number {
    return this.resolved.parses;
  }

  get categories(): readonly string[] {
    return this.resolved.categories;
  }

  get issues(): readonly LineIssue[] {
    return this.resolved.issues;
  }

  // ---- options -------------------------------------------------------------

  private get animated(): boolean {
    const host = this as unknown as LineChartHost;
    const a = host.animation;
    return !(a === false || (typeof a === 'object' && a.enabled === false));
  }

  private get duration(): number {
    const host = this as unknown as LineChartHost;
    return typeof host.animation === 'object'
      ? (host.animation.duration ?? 600)
      : 600;
  }

  private get legendVisible(): boolean {
    const host = this as unknown as LineChartHost;
    const l = host.legend;
    return l === undefined
      ? true
      : typeof l === 'boolean'
        ? l
        : l.visible !== false;
  }

  private get tooltipMode(): 'shared' | 'none' {
    const host = this as unknown as LineChartHost;
    return host.tooltip?.mode ?? 'shared';
  }

  private get keyboard(): boolean {
    const host = this as unknown as LineChartHost;
    return (
      host.accessibility?.keyboard?.enabled !== false &&
      this.tooltipMode !== 'none'
    );
  }

  private get chartWidth(): number {
    const host = this as unknown as LineChartHost;
    return typeof host.width === 'number'
      ? host.width
      : host.measured.width || DEFAULT_WIDTH;
  }

  private get chartHeight(): number {
    const host = this as unknown as LineChartHost;
    if (typeof host.height === 'number') return host.height;
    if (host.height === '100%' && host.measured.height > 0)
      return host.measured.height;
    return DEFAULT_HEIGHT;
  }
}
