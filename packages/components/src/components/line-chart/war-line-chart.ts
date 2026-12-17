import {
  DATA_KEYS,
  DEFAULT_HEIGHT,
  DEFAULT_WIDTH,
  createChartUid,
} from './line-chart-constants.js';
import type {
  Domain,
  LineBand,
  LineIssue,
  Resolved,
  ResolvedSeries,
} from './line-chart-core.js';
import { LINE_CHART_PROPERTIES } from './line-chart-properties.js';
import type { LineMarkerPos } from './line-chart-markers.js';
import type { LineShaped } from './line-chart-data.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { PropertyValues, TemplateResult } from 'lit';
import { WarElement } from '../../base/war-element.js';
import type {
  WarLineChartAccessibility,
  WarLineChartAxis,
  WarLineChartColorAssignment,
  WarLineChartCurve,
  WarLineChartDataOptions,
  WarLineChartMarkers,
  WarLineChartMissing,
  WarLineChartPalette,
  WarLineChartSeries,
  WarLineChartSize,
  WarLineChartTooltip,
  WarLineChartXAxis,
  WarLineChartYAxis,
} from './line-chart-types.js';
import {
  applyAppendedPoints,
  applyBatchedPush,
  applyInvalidation,
  applyPrependedPoints,
  applySeriesAdd,
  applySeriesMove,
  applySeriesRemove,
  formatChartCsv,
  formatChartJson,
  getAxis,
  getBand,
  getDomain,
  getModel,
  getPoint,
  getPointByKey,
  getStackTops,
  loadChartData,
  updateSeries,
} from './line-chart-points.js';
import {
  applyGroupShow,
  applyIsolation,
  applyIsolationRestore,
  applySeriesHide,
  applySeriesShow,
  getState,
  isSeriesVisible,
  setState,
  toggleGroup,
  toggleSeries,
} from './line-chart-visibility.js';
import {
  applyPointDeselect,
  applyPointSelect,
  applySelectionClear,
  getSelectedPoints,
  handleClick,
  handleKey,
  handleLeave,
  handleMove,
  setActive,
  togglePoint,
} from './line-chart-selection.js';
import {
  applyResizeObserver,
  applyResizeUnobserve,
  renderCanvas,
} from './line-chart-layout.js';
import { applyUpdateChanges } from './line-chart-update.js';
import { defineWarElement } from '../../base/registration.js';
import { devWarn } from '../../base/dev-warn.js';
import { getAccessibleName } from './line-chart-labels.js';
import { getLineChartHost } from './line-chart-host.js';
import { en as lineChartEnglish } from '@warlockcode/warui-core/i18n/messages/line-chart';
import { lineChartStyles } from './line-chart-styles.js';
import { registerMessages } from '../../base/messages.js';
import { render } from './line-chart-template.js';

export type {
  WarLineChartGrid,
  WarLineChartYAxis,
  WarLineChartXAxis,
  WarLineChartTooltip,
  WarLineChartAccessibility,
  WarLineChartAxis,
  WarLineChartResizeDetail,
  WarLineChartSize,
  WarLineChartSeries,
  WarLineChartMissing,
  WarLineChartMarkers,
  WarLineChartDataOptions,
  WarLineChartCurve,
  WarLineChartPalette,
  WarLineChartColorAssignment,
  WarLineChartPoint,
  WarLineChartIssue,
  WarLineChartResolvedSeries,
} from './line-chart-types.js';

registerMessages('line-chart', 'en', lineChartEnglish);

/**
 * Line chart for one category field and one or more measure fields; takes the same data as `war-bar-chart`.
 * @tag war-line-chart
 *
 * @fires war-resize - The size changed; detail has `oldSize` and `size`.
 * @fires war-animation-start - Detail has `duration` (0 when animation is off).
 * @fires war-animation-end - Detail has `duration`.
 * @fires war-a11y-warning - Detail has `code` (`missing-name`).
 * @fires war-data-issue - Detail has `issues`.
 * @csspart svg - The drawing.
 * @csspart line - Each series line.
 * @csspart axis - The axis labels.
 * @csspart tooltip - The shared tooltip.
 * @csspart legend - The legend.
 */
export class WarLineChart extends WarElement {
  static override styles = [WarElement.styles, ...lineChartStyles];
  static override properties = LINE_CHART_PROPERTIES;

  /** Records: an array of objects. */
  declare data: unknown[];
  declare series: WarLineChartSeries[];
  declare categoryKey: string;
  declare valueKey: string;
  /** Alias of `categoryKey`. */
  declare xField: string | undefined;
  /** Alias of `valueKey`. */
  declare yField: string | undefined;
  /** How null and absent values draw: a gap, a bridge or zero. */
  declare missing: WarLineChartMissing;
  declare curve: WarLineChartCurve;
  declare markers: WarLineChartMarkers | undefined;
  declare palette: WarLineChartPalette;
  declare colorAssignment: WarLineChartColorAssignment;
  /** `false` or `{ enabled: false }` turns every animation off. */
  declare animation:
    boolean | { enabled?: boolean; duration?: number } | undefined;
  declare dataOptions: WarLineChartDataOptions | undefined;
  /** Secondary value axis for series with `axis: 'y2'`. */
  declare y2Axis: WarLineChartYAxis | undefined;
  declare private hiddenIds: ReadonlySet<string>;
  declare private emphasized: string | undefined;
  declare private selectedKeys: ReadonlySet<string>;
  declare private keySeries: string | undefined;
  declare private announcement: string;
  private markPos: LineMarkerPos[] = [];
  /** The area and band module; loaded once a series uses either. */
  private areaFeature?: typeof import('./features/area.js');
  private areaLoad?: Promise<void>;
  /** A promise, a function returning one, a subscribable or an async iterable that supplies data. */
  declare source: unknown;
  declare dataVersion: unknown;
  declare private sourceState: {
    status: 'idle' | 'loading' | 'error' | 'ready';
    error?: unknown;
  };
  declare xAxis: WarLineChartXAxis | undefined;
  declare yAxis: WarLineChartYAxis | undefined;
  declare tooltip: WarLineChartTooltip | undefined;
  declare legend: boolean | { visible?: boolean } | undefined;
  /** Pixels, or `auto` / `100%` to follow the parent. */
  declare width: WarLineChartSize | undefined;
  declare height: WarLineChartSize | undefined;
  declare autoResize: boolean;
  declare theme: 'auto' | 'light' | 'dark';
  /** Accessible name. */
  declare label: string;
  declare accessibility: WarLineChartAccessibility | undefined;
  declare locale: string | undefined;
  declare private measured: { width: number; height: number };
  declare private active: number | undefined;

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
  private warnedName = '';
  private lastInput: unknown;
  private lastVersion: unknown;
  private forceResolve = false;
  private readonly uid = createChartUid();
  private visibilityBefore: Set<string> | undefined;
  private sourceToken = 0;
  private unsubscribe: (() => void) | undefined;
  private shaped: LineShaped | undefined;
  private pending: unknown[] | undefined;
  private pendingTimer: ReturnType<typeof setTimeout> | undefined;
  private shown = '';

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.categoryKey = 'category';
    this.valueKey = 'value';
    this.missing = 'gap';
    this.curve = 'linear';
    this.palette = 'default';
    this.colorAssignment = 'byIndex';
    this.autoResize = true;
    this.theme = 'auto';
    this.label = '';
    this.measured = { width: 0, height: 0 };
    this.hiddenIds = new Set();
    this.selectedKeys = new Set();
    this.announcement = '';
  }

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

  /** Adds records at the end (or the start) and caps the length with `dataOptions.maxPoints`. Never mutates the old array. */
  appendPoints(rows: unknown[], where: 'end' | 'start' = 'end'): void {
    return applyAppendedPoints(getLineChartHost(this), rows, where);
  }

  prependPoints(rows: unknown[]): void {
    return applyPrependedPoints(getLineChartHost(this), rows);
  }

  /** Queues records and applies them together once per `interval` ms (default: next frame, 16 ms). `dataOptions.maxPoints` drops the oldest. */
  pushBatched(rows: unknown[], interval = 16): void {
    return applyBatchedPush(getLineChartHost(this), rows, interval);
  }

  isSeriesVisible(id: string): boolean {
    return isSeriesVisible(getLineChartHost(this), id);
  }

  showSeries(id: string): void {
    return applySeriesShow(getLineChartHost(this), id);
  }

  hideSeries(id: string): void {
    return applySeriesHide(getLineChartHost(this), id);
  }

  /** Toggles a series; `war-series-toggle` is cancelable and carries `id` and `visible`. Returns whether it changed. */
  toggleSeries(id: string): boolean {
    return toggleSeries(getLineChartHost(this), id);
  }

  /** Shows only this series; `restoreIsolation` brings the previous visibility back. */
  isolate(id: string): void {
    return applyIsolation(getLineChartHost(this), id);
  }

  restoreIsolation(): void {
    return applyIsolationRestore(getLineChartHost(this));
  }

  showGroup(group: string, visible = true): void {
    return applyGroupShow(getLineChartHost(this), group, visible);
  }

  toggleGroup(group: string): void {
    return toggleGroup(getLineChartHost(this), group);
  }

  addSeries(def: WarLineChartSeries): void {
    return applySeriesAdd(getLineChartHost(this), def);
  }

  removeSeries(id: string): void {
    return applySeriesRemove(getLineChartHost(this), id);
  }

  /** Changes options of one series; its id, visibility and slot stay. */
  updateSeries(id: string, patch: Partial<WarLineChartSeries>): void {
    return updateSeries(getLineChartHost(this), id, patch);
  }

  moveSeries(id: string, to: number): void {
    return applySeriesMove(getLineChartHost(this), id, to);
  }

  /** Visibility, order and axis bindings as plain JSON. */
  getState(): {
    order: string[];
    hidden: string[];
    axes: Record<string, 'y' | 'y2'>;
  } {
    return getState(getLineChartHost(this));
  }

  setState(state: {
    order?: string[];
    hidden?: string[];
    axes?: Record<string, 'y' | 'y2'>;
  }): void {
    return setState(getLineChartHost(this), state);
  }

  /** Runs the `source` again (retry after an error, or a new view). */
  async reload(): Promise<void> {
    return loadChartData(getLineChartHost(this));
  }

  /** Forces a re-read of the data, for `changeDetection: 'manual'` and mutable buffers. */
  invalidate(): void {
    return applyInvalidation(getLineChartHost(this));
  }

  /** The normalized model after parsing, ordering and transforms; a copy. */
  getModel(): {
    categories: string[];
    series: { id: string; name: string; values: (number | null)[] }[];
    offsets: Record<string, string>;
  } {
    return getModel(getLineChartHost(this));
  }

  toJSON(): string {
    return formatChartJson(getLineChartHost(this));
  }

  toCsv(): string {
    return formatChartCsv(getLineChartHost(this));
  }

  /** The source record, its index and parsed values for one point. */
  getPoint(
    seriesId: string,
    index: number,
  ):
    | { datum: unknown; index: number; category: string; value: number | null }
    | undefined {
    return getPoint(getLineChartHost(this), seriesId, index);
  }

  /** Looks up a record by `dataOptions.pointKey`. */
  findByKey(key: unknown): unknown {
    return getPointByKey(getLineChartHost(this), key);
  }

  /** The axis `x` (categories) or `y` (the rendered domain). */
  getAxis(id: 'x' | 'y'): WarLineChartAxis {
    return getAxis(getLineChartHost(this), id);
  }

  // ---- options -------------------------------------------------------------

  private get animated(): boolean {
    const a = this.animation;
    return !(a === false || (typeof a === 'object' && a.enabled === false));
  }
  private get duration(): number {
    return typeof this.animation === 'object'
      ? (this.animation.duration ?? 600)
      : 600;
  }
  private get legendVisible(): boolean {
    const l = this.legend;
    return l === undefined
      ? true
      : typeof l === 'boolean'
        ? l
        : l.visible !== false;
  }
  private get tooltipMode(): 'shared' | 'none' {
    return this.tooltip?.mode ?? 'shared';
  }
  private get keyboard(): boolean {
    return (
      this.accessibility?.keyboard?.enabled !== false &&
      this.tooltipMode !== 'none'
    );
  }
  private get chartWidth(): number {
    return typeof this.width === 'number'
      ? this.width
      : this.measured.width || DEFAULT_WIDTH;
  }
  private get chartHeight(): number {
    if (typeof this.height === 'number') return this.height;
    if (this.height === '100%' && this.measured.height > 0)
      return this.measured.height;
    return DEFAULT_HEIGHT;
  }

  override willUpdate(changed: PropertyValues): void {
    return applyUpdateChanges(getLineChartHost(this), changed);
  }

  protected override getUpdateComplete(): Promise<boolean> {
    const done = super.getUpdateComplete();
    if (this.areaFeature || !this.series?.some((s) => s.area || s.band))
      return done;
    return done.then((ok) =>
      this.areaLoad && !this.areaFeature
        ? this.areaLoad.then(() => super.getUpdateComplete())
        : ok,
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    applyResizeObserver(getLineChartHost(this));
  }

  override disconnectedCallback(): void {
    applyResizeUnobserve(getLineChartHost(this));
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    super.disconnectedCallback();
  }

  override updated(changed: PropertyValues): void {
    renderCanvas(getLineChartHost(this));
    this.style.setProperty(
      '--war-linechart-duration',
      `${this.animated ? this.duration : 0}ms`,
    );
    if (changed.has('source')) void this.reload();
    this.toggleAttribute('data-fill-height', this.height === '100%');
    if (this.theme === 'light' || this.theme === 'dark')
      this.setAttribute('data-war-theme', this.theme);
    else if (changed.has('theme')) this.removeAttribute('data-war-theme');
    if (
      changed.has('autoResize') &&
      this.hasUpdated &&
      changed.get('autoResize') !== undefined
    )
      applyResizeObserver(getLineChartHost(this));
    const dataChanged =
      DATA_KEYS.some((k) => changed.has(k)) || changed.size === 0;
    if (dataChanged) {
      const duration = this.animated ? this.duration : 0;
      this.emit('animation-start', { duration });
      if (duration === 0) this.emit('animation-end', { duration });
      else
        setTimeout(
          () => this.isConnected && this.emit('animation-end', { duration }),
          duration,
        );
      if (this.resolved.issues.length) {
        this.emit('data-issue', { issues: this.resolved.issues });
        for (const issue of this.resolved.issues)
          devWarn('war-line-chart', issue.message);
      }
    }
    const name = getAccessibleName(getLineChartHost(this));
    if (
      !name &&
      this.accessibility?.enabled !== false &&
      this.warnedName !== 'x'
    ) {
      this.warnedName = 'x';
      this.emit('a11y-warning', { code: 'missing-name' });
      devWarn(
        'war-line-chart',
        'set `label`, `title` or `accessibility.label` to name the chart.',
      );
    } else if (name) this.warnedName = '';
  }

  /** Shows the shared tooltip at a category index, or hides it. */
  setActive(index: number | undefined): void {
    return setActive(getLineChartHost(this), index);
  }

  /** Selected points as `{ seriesId, index }`. */
  getSelectedPoints(): { seriesId: string; index: number }[] {
    return getSelectedPoints(getLineChartHost(this));
  }

  /** Selects a point; `single` mode replaces the selection, `multiple` adds to it. */
  selectPoint(seriesId: string, index: number): void {
    return applyPointSelect(getLineChartHost(this), seriesId, index);
  }

  deselectPoint(seriesId: string, index: number): void {
    return applyPointDeselect(getLineChartHost(this), seriesId, index);
  }

  clearSelection(): void {
    return applySelectionClear(getLineChartHost(this));
  }

  togglePoint(seriesId: string, index: number): void {
    return togglePoint(getLineChartHost(this), seriesId, index);
  }

  private handleClick = (event: MouseEvent): void =>
    handleClick(getLineChartHost(this), event);

  // ---- interaction ---------------------------------------------------------

  private plot = { left: 0, top: 0, width: 0, height: 0 };

  private handleMove = (event: PointerEvent): void =>
    handleMove(getLineChartHost(this), event);

  private handleLeave = (): void => handleLeave(getLineChartHost(this));

  private handleKey = (event: KeyboardEvent): void =>
    handleKey(getLineChartHost(this), event);

  override render(): TemplateResult {
    return render(getLineChartHost(this));
  }
}

defineWarElement('line-chart', WarLineChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-line-chart': WarLineChart;
  }
}
