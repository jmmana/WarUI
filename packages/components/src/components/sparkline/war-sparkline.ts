import { createTheme } from '@warlockcode/warui-themes';
import { svg, type PropertyValues } from 'lit';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { downsample, type WarSparklineCurve, type WarSparklineDownsampleMethod, type WarSparklineNullHandling, type WarSparklinePoint, type WarSparklineShape, type WarSparklineType } from './sparkline-core.js';
import type { WarSparklineMessages } from './sparkline-messages.js';
import { sparklineStyles } from './sparkline-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSparklineTheme, WarSparklineSymbolSet, WarSparklineSeries, WarSparklineMarker, WarSparklineThreshold, WarSparklineVerticalMarker, WarSparklineBand, WarSparklineRule, WarSparklinePointDetail, WarSparklineActiveDetail, WarSparklineErrorDetail, WarSparklineThemeDetail, WarSparklineProgressDetail, WarSparklineThemeFile, WarSparklineFormatter, WarSparklineMetrics, WarSparklineSource, Shape, Series, Scene } from './sparkline-types.js';
import { sizes, groups, live, resized } from './sparkline-constants.js';

import { getSparklineHost } from './sparkline-host.js';
import { SPARKLINE_PROPERTIES } from './sparkline-properties.js';
import { dispose, unsubscribe, resize, subscribeSource, append, push, flush, resume, shownPoints, count } from './sparkline-stream.js';
import { build, startWorker, cancel, whenIdle, checksum, getMetrics, willUpdate } from './sparkline-scene.js';
import { drawCartesian } from './sparkline-cartesian.js';
import { mirrored, draw, drawPie, drawBullet, thresholdList, trendDirection, trendColor, drawMarkers } from './sparkline-shapes.js';
import { problem, detail, pointText, triggers, placeTip, fitTip, say, getPointAt } from './sparkline-tooltip.js';
import { nearest, engage, leave, onMove, onDown, onUp, onClick, onKey, showTable, play, stop } from './sparkline-interaction.js';
import { resolvedLocale, text, formatValue, formatDate, getSummary, summaryText, formatCount, setMessages } from './sparkline-locale.js';
import { getToken, setTheme, exportTheme, importTheme, resolvedTheme, themeChanged, applyTokens } from './sparkline-theme.js';
import { usesCanvas, paint, renderShapes, renderActive, labelFor, renderTrend, render } from './sparkline-render.js';

export type { WarSparklineTheme, WarSparklineSymbolSet, WarSparklineSeries, WarSparklineMarker, WarSparklineThreshold, WarSparklineVerticalMarker, WarSparklineBand, WarSparklineRule, WarSparklinePointDetail, WarSparklineActiveDetail, WarSparklineErrorDetail, WarSparklineThemeDetail, WarSparklineProgressDetail, WarSparklineThemeFile, WarSparklineFormatter, WarSparklineMetrics, WarSparklineSource } from './sparkline-types.js';

export { WarUIConfig };

let totalRenders = 0;

let ids = 0;

let resizer: ResizeObserver | undefined;

/**
 * Compact inline chart: line, area, bar, win/loss, pie and bullet sparklines
 * with markers, tooltips, keyboard exploration, streaming and a text summary.
 * @tag war-sparkline
 *
 * @slot empty - Replaces the empty state text.
 * @slot tooltip - Static content shown inside the tooltip after the value.
 * @slot start - Content before the plot.
 * @slot end - Content after the plot.
 * @csspart plot - Drawing box.
 * @csspart data - Group of data shapes.
 * @csspart line - Line path.
 * @csspart area - Area path.
 * @csspart bar - Bar or column.
 * @csspart marker - Point marker.
 * @csspart band - Range band.
 * @csspart threshold - Threshold line.
 * @csspart tooltip - Tooltip box.
 * @csspart label - Start and end value labels.
 * @csspart trend - Trend indicator.
 * @csspart legend - Band and threshold legend.
 * @csspart empty - Empty or error state.
 *
 * @fires {CustomEvent<WarSparklinePointDetail>} war-point-click - A point was clicked or chosen with Enter.
 * @fires {CustomEvent<null>} war-background-click - The plot was clicked away from any point.
 * @fires {CustomEvent<WarSparklineActiveDetail>} war-active-change - The active point changed.
 * @fires {CustomEvent<WarSparklineErrorDetail>} war-data-error - The data is empty, short or invalid.
 * @fires {CustomEvent<WarSparklineThemeDetail>} war-theme-change - The theme changed.
 * @fires {CustomEvent<WarSparklineProgressDetail>} war-progress - Worker downsampling advanced.
 */
export class WarSparkline extends WarElement {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    table: {
      props: { tableView: false },
      load: () => import('./features/table.js'),
    },
  });

  static override styles = [WarElement.styles, sparklineStyles];

  static override properties = SPARKLINE_PROPERTIES;

  declare data: unknown;

  declare values: unknown;

  declare series: WarSparklineSeries[] | undefined;

  declare type: WarSparklineType;

  declare xField: string;

  declare yField: string;

  declare labelField: string;

  declare xType: 'linear' | 'category' | 'time';

  declare categories: string[] | undefined;

  declare nullHandling: WarSparklineNullHandling;

  declare connectNulls: boolean;

  declare min: number | undefined;

  declare max: number | undefined;

  declare domain: [number, number] | undefined;

  declare domainPadding: number;

  declare baseline: number | undefined;

  declare baselineValue: number | undefined;

  declare windowSize: number;

  declare window: [number, number] | undefined;

  declare streaming: boolean;

  declare paused: boolean;

  declare normalise: boolean;

  declare normaliseMode: 'unit' | 'percent';

  declare downsample: boolean;

  declare downsampleMethod: WarSparklineDownsampleMethod;

  declare maxPoints: number;

  declare minPoints: number;

  declare empty: string;

  declare emptyTemplate: unknown;

  declare error: string;

  declare stroke: string;

  declare strokeWidth: number | undefined;

  declare strokeDasharray: string;

  declare fill: string;

  declare barWidth: number | undefined;

  declare barGap: number | undefined;

  declare threshold: number | undefined;

  declare drawBand: number;

  declare curve: WarSparklineCurve;

  declare interpolation: WarSparklineCurve | undefined;

  declare tension: number;

  declare positiveColor: string;

  declare negativeColor: string;

  declare target: number | undefined;

  declare comparative: number | undefined;

  declare crisp: boolean;

  declare renderer: 'svg' | 'canvas' | 'auto';

  declare backend: 'svg' | 'canvas' | 'auto' | undefined;

  declare autoThreshold: number;

  declare showStart: boolean;

  declare showEnd: boolean;

  declare endMarker: WarSparklineShape | undefined;

  declare showMin: boolean;

  declare showMax: boolean;

  declare allTies: boolean;

  declare markers: WarSparklineMarker[] | undefined;

  declare markerShape: WarSparklineShape;

  declare thresholds: (WarSparklineThreshold | number)[] | undefined;

  declare verticalMarkers: WarSparklineVerticalMarker[] | undefined;

  declare xMarkers: number[] | undefined;

  declare bands: WarSparklineBand[] | undefined;

  declare spotColors:
    { first?: string; last?: string; min?: string; max?: string } | undefined;

  declare highlightSpots: boolean;

  declare showTrend: boolean;

  declare trendDisplay: 'arrow' | 'delta' | 'both';

  declare trendFrom: 'first' | 'previous';

  declare clipMarkers: boolean;

  declare showBandLegend: boolean;

  declare rules: WarSparklineRule[] | undefined;

  declare tooltip: boolean;

  declare tooltipFormat: WarSparklineFormatter | string | undefined;

  declare tooltipTemplate: string;

  declare renderLabel: WarSparklineFormatter | undefined;

  declare tooltipPlacement: 'auto' | 'top' | 'bottom' | 'start' | 'end';

  declare tooltipBoundary: HTMLElement | undefined;

  declare tooltipTrigger: string;

  declare tooltipDismiss: number;

  declare crosshair: 'none' | 'x' | 'y' | 'both';

  declare interactive: boolean;

  declare focusable: boolean;

  declare wrap: boolean;

  declare activeIndex: number;

  declare group: string;

  declare pauseOnInteract: boolean;

  declare label: string;

  declare description: string;

  declare summary: boolean;

  declare summaryParts: string;

  declare summaryFn: ((points: WarSparklinePoint[]) => string) | undefined;

  declare decorative: boolean;

  declare tableView: boolean;

  declare tableToggle: boolean;

  declare announce: 'off' | 'value' | 'full';

  declare announceFormat: WarSparklineFormatter | undefined;

  declare announceDelay: number;

  declare contrastMode: 'auto' | 'more' | 'forced';

  declare forcedColors: boolean;

  declare motion: 'auto' | 'full' | 'none';

  declare respectReducedMotion: boolean;

  declare encodings: boolean;

  declare dashSet: string[] | undefined;

  declare markerShapes: WarSparklineShape[] | undefined;

  declare sonify: boolean;

  declare sonifyRange: [number, number];

  declare sonifySpeed: number;

  declare theme: WarSparklineTheme | '';

  declare themeTransition: boolean;

  declare size: string;

  declare density: '' | 'compact' | 'comfortable' | 'spacious';

  declare inline: boolean;

  declare color: string;

  declare trendColors: boolean;

  declare trendThreshold: number;

  declare invertTrend: boolean;

  declare brandColor: string;

  declare lineJoin: 'round' | 'miter' | 'bevel' | '';

  declare lineCap: 'round' | 'butt' | 'square' | '';

  declare locale: string;

  declare messages: Partial<WarSparklineMessages> | undefined;

  declare mirrorSeries: boolean;

  declare keyDirection: 'auto' | 'ltr' | 'rtl';

  declare valueFormat:
    Intl.NumberFormatOptions | ((value: number) => string) | undefined;

  declare compact: boolean;

  declare unit: string;

  declare currency: string;

  declare numberingSystem: string;

  declare calendar: string;

  declare calendarSystem: string;

  declare timeZone: string;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare showLabels: boolean;

  declare startLabel: string;

  declare endLabel: string;

  declare labelDir: '' | 'ltr' | 'rtl' | 'auto';

  declare autoDetectDir: boolean;

  declare labelWrap: boolean;

  declare labelMaxLength: number;

  declare trendSymbols: [string, string, string] | undefined;

  declare symbolSet: WarSparklineSymbolSet;

  declare dataSource: WarSparklineSource | undefined;

  declare valueGetter: ((item: unknown) => unknown) | undefined;

  declare lazy: boolean;

  declare rootMargin: string;

  declare placeholder: string;

  declare resizeDebounce: number;

  declare pauseHidden: boolean;

  declare worker: boolean;

  declare testMode: boolean;

  declare seed: number;

  declare freezeTime: number | undefined;

  declare metricsMarks: boolean;

  declare private tip: { text: string; x: number; y: number } | null;

  declare private announcement: string;

  declare private boxWidth: number;

  declare private boxHeight: number;

  declare private visible: boolean;

  private readonly uid = `war-sparkline-${++ids}`;

  private model: Series[] = [];

  private scene: Scene = { shapes: [], positions: [] };

  private metrics: WarSparklineMetrics = {
    data: 0,
    geometry: 0,
    render: 0,
    renders: 0,
    points: 0,
    drawn: 0,
  };

  private pending: unknown[] = [];

  private held: unknown[] = [];

  private frame = 0;

  private interacting = false;

  private stopSource: (() => void) | undefined;

  private resizeTimer: ReturnType<typeof setTimeout> | undefined;

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private tipTimer: ReturnType<typeof setTimeout> | undefined;

  private lastAnnounce = 0;

  private audio: AudioContext | undefined;

  private seenObserver: IntersectionObserver | undefined;

  private job: { worker: Worker; url: string; done: () => void } | undefined;

  private workerPoints = new Map<number, WarSparklinePoint[]>();

  private errorCause = '';

  private tabIndexSet = false;

  constructor() {
    super();
    this.data = [];
    this.type = 'line';
    this.xField = 'x';
    this.yField = 'y';
    this.labelField = 'label';
    this.xType = 'linear';
    this.nullHandling = 'gap';
    this.connectNulls = false;
    this.domainPadding = 0;
    this.windowSize = 0;
    this.streaming = false;
    this.paused = false;
    this.normalise = false;
    this.normaliseMode = 'unit';
    this.downsample = true;
    this.downsampleMethod = 'lttb';
    this.maxPoints = 500;
    this.minPoints = 1;
    this.empty = '';
    this.error = '';
    this.stroke = '';
    this.strokeDasharray = '';
    this.fill = '';
    this.drawBand = 0;
    this.curve = 'linear';
    this.tension = 1;
    this.positiveColor = '';
    this.negativeColor = '';
    this.crisp = false;
    this.renderer = 'svg';
    this.autoThreshold = 1000;
    this.showStart = false;
    this.showEnd = false;
    this.showMin = false;
    this.showMax = false;
    this.allTies = false;
    this.markerShape = 'circle';
    this.highlightSpots = false;
    this.showTrend = false;
    this.trendDisplay = 'both';
    this.trendFrom = 'first';
    this.clipMarkers = true;
    this.showBandLegend = false;
    this.tooltip = true;
    this.tooltipTemplate = '';
    this.tooltipPlacement = 'auto';
    this.tooltipTrigger = 'hover focus tap';
    this.tooltipDismiss = 0;
    this.crosshair = 'none';
    this.interactive = true;
    this.focusable = true;
    this.wrap = false;
    this.activeIndex = -1;
    this.group = '';
    this.pauseOnInteract = false;
    this.label = '';
    this.description = '';
    this.summary = false;
    this.summaryParts = 'direction extremes last';
    this.decorative = false;
    this.tableView = false;
    this.tableToggle = false;
    this.announce = 'value';
    this.announceDelay = 100;
    this.contrastMode = 'auto';
    this.forcedColors = false;
    this.motion = 'auto';
    this.respectReducedMotion = true;
    this.encodings = false;
    this.sonify = false;
    this.sonifyRange = [220, 880];
    this.sonifySpeed = 8;
    this.theme = '';
    this.themeTransition = false;
    this.size = '';
    this.density = '';
    this.inline = false;
    this.color = '';
    this.trendColors = false;
    this.trendThreshold = 0;
    this.invertTrend = false;
    this.brandColor = '';
    this.lineJoin = '';
    this.lineCap = '';
    this.locale = '';
    this.mirrorSeries = true;
    this.keyDirection = 'auto';
    this.compact = false;
    this.unit = '';
    this.currency = '';
    this.numberingSystem = '';
    this.calendar = '';
    this.calendarSystem = '';
    this.timeZone = '';
    this.showLabels = false;
    this.startLabel = '';
    this.endLabel = '';
    this.labelDir = '';
    this.autoDetectDir = false;
    this.labelWrap = false;
    this.labelMaxLength = 0;
    this.symbolSet = 'arrows';
    this.lazy = false;
    this.rootMargin = '100px';
    this.placeholder = '';
    this.resizeDebounce = 0;
    this.pauseHidden = false;
    this.worker = false;
    this.testMode = false;
    this.seed = 1;
    this.metricsMarks = false;
    this.tip = null;
    this.announcement = '';
    this.boxWidth = 120;
    this.boxHeight = 32;
    this.visible = true;
    this.addEventListener('keydown', (event) => this.onKey(event));
    this.addEventListener('focus', () => {
      if (!this.triggers('focus') || this.activeIndex >= 0) return;
      this.setActive(this.count - 1, 'keyboard');
    });
    this.addEventListener('blur', () => this.leave('keyboard'));
  }

  /** Live instances, shared observers and total renders on this page. */
  static get renderStats(): {
    instances: number;
    observed: number;
    renders: number;
  } {
    return {
      instances: live.size,
      observed: resized.size,
      renders: totalRenders,
    };
  }

  static get memoryStats(): { instances: number; groups: number } {
    return { instances: live.size, groups: groups.size };
  }

  /** Registers a `size` preset made of `--war-sparkline-*` tokens. */
  static registerSize(name: string, tokens: Record<string, string>): void {
    sizes.set(name, tokens);
  }

  /** Light and dark token sets from one brand colour, with contrast results. */
  static generateTheme(brandColor: string) {
    return {
      light: createTheme({ color: brandColor, scheme: 'light' }),
      dark: createTheme({ color: brandColor, scheme: 'dark' }),
    };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    live.add(this);
    this.disposables.add(() => live.delete(this));
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    this.disposables.add(() => this.release());
    this.joinGroup();
    this.observeBox();
    this.subscribeSource();
    const view = this.ownerDocument.defaultView;
    const scheme = view?.matchMedia?.('(prefers-color-scheme: dark)');
    if (scheme?.addEventListener) {
      const changed = () => this.theme === 'auto' && this.themeChanged();
      scheme.addEventListener('change', changed);
      this.disposables.add(() => scheme.removeEventListener('change', changed));
    }
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.tip) this.tip = null;
    };
    this.ownerDocument.addEventListener('keydown', dismiss);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', dismiss),
    );
  }

  /** Releases observers, timers, workers and subscriptions; safe to call twice. */
  dispose(): void { dispose(getSparklineHost(this)); }

  /** Stops the `dataSource` subscription. */
  unsubscribe(): void { unsubscribe(getSparklineHost(this)); }

  private release(): void {
    this.unsubscribe();
    this.cancel();
    this.stop();
    clearTimeout(this.resizeTimer);
    clearTimeout(this.announceTimer);
    clearTimeout(this.tipTimer);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    const plot = this.renderRoot?.querySelector('[part="plot"]');
    if (plot) {
      resizer?.unobserve(plot);
      resized.delete(plot);
    }
    this.seenObserver?.disconnect();
    this.seenObserver = undefined;
    this.leaveGroup();
    this.workerPoints.clear();
  }

  private observeBox(): void {
    void this.updateComplete.then(() => {
      const plot = this.renderRoot.querySelector('[part="plot"]');
      if (!plot || !this.isConnected) return;
      if (typeof ResizeObserver === 'function') {
        resizer ??= new ResizeObserver((entries) => {
          for (const entry of entries)
            resized.get(entry.target)?.resize(entry.contentRect);
        });
        resized.set(plot, this);
        resizer.observe(plot);
      }
      if (
        (this.lazy || this.pauseHidden) &&
        typeof IntersectionObserver === 'function'
      ) {
        if (this.lazy) this.visible = false;
        this.seenObserver = new IntersectionObserver(
          (entries) => {
            const seen = entries.at(-1)!.isIntersecting;
            if (seen || this.pauseHidden) this.visible = seen;
            if (seen && !this.pauseHidden) this.seenObserver?.disconnect();
          },
          { rootMargin: this.rootMargin },
        );
        this.seenObserver.observe(this);
      }
    });
  }

  private resize(rect: { width: number; height: number }): void { resize(getSparklineHost(this), rect); }

  private joinGroup(): void {
    this.leaveGroup();
    if (!this.group) return;
    let members = groups.get(this.group);
    if (!members) groups.set(this.group, (members = new Set()));
    members.add(this);
  }

  private leaveGroup(): void {
    for (const [name, members] of groups) {
      members.delete(this);
      if (!members.size) groups.delete(name);
    }
  }

  private subscribeSource(): void { subscribeSource(getSparklineHost(this)); }

  /** Adds one or more points; they are drawn together in the next frame. */
  append(...points: unknown[]): void { append(getSparklineHost(this), ...points); }

  /** Alias of `append`. */
  push(...points: unknown[]): void { push(getSparklineHost(this), ...points); }

  private flush(): void { flush(getSparklineHost(this)); }

  private resume(): void { resume(getSparklineHost(this)); }

  /** The points that are currently shown (after window and missing value handling). */
  get shownPoints(): WarSparklinePoint[] { return shownPoints(getSparklineHost(this)); }

  private get count(): number { return count(getSparklineHost(this)); }

  private get resolvedLocale(): string { return resolvedLocale(getSparklineHost(this)); }

  private get text(): WarSparklineMessages { return text(getSparklineHost(this)); }

  /** Formats a number with the locale, unit, currency, compact and digit settings. */
  formatValue(value: number | null): string { return formatValue(getSparklineHost(this), value); }

  /** Formats a time with the locale, time zone, calendar and digit settings. */
  formatDate(value: number): string { return formatDate(getSparklineHost(this), value); }

  private build(): void { build(getSparklineHost(this)); }

  private startWorker(order: number, points: WarSparklinePoint[], limit: number,): WarSparklinePoint[] { return startWorker(getSparklineHost(this), order, points, limit); }

  private working: Promise<void> | undefined;

  /** Cancels a running worker job. */
  cancel(): void { cancel(getSparklineHost(this)); }

  private get mirrored(): boolean { return mirrored(getSparklineHost(this)); }

  private draw(): void { draw(getSparklineHost(this)); }

  private drawPie(shapes: Shape[], positions: Scene['positions']): void { drawPie(getSparklineHost(this), shapes, positions); }

  private drawBullet(shapes: Shape[], positions: Scene['positions']): void { drawBullet(getSparklineHost(this), shapes, positions); }

  private drawCartesian(shapes: Shape[], positions: Scene['positions'], width: number, height: number,): void { drawCartesian(getSparklineHost(this), shapes, positions, width, height); }

  private thresholdList(): WarSparklineThreshold[] { return thresholdList(getSparklineHost(this)); }

  private trendDirection(delta: number): 'up' | 'down' | 'flat' { return trendDirection(getSparklineHost(this), delta); }

  private trendColor(delta: number): string { return trendColor(getSparklineHost(this), delta); }

  private drawMarkers(shapes: Shape[], map: Map<number, { x: number; y: number }>, main: Series, values: (number | null)[],): void { drawMarkers(getSparklineHost(this), shapes, map, main, values); }

  private problem(): '' | 'empty' | 'short' | 'invalid' { return problem(getSparklineHost(this)); }

  private detail(index: number, order = 0): WarSparklinePointDetail | null { return detail(getSparklineHost(this), index, order); }

  private pointText(index: number): string { return pointText(getSparklineHost(this), index); }

  private triggers(name: string): boolean { return triggers(getSparklineHost(this), name); }

  /** Makes a point active, or clears it with -1. */
  setActive(
    index: number,
    source: WarSparklineActiveDetail['source'] = 'api',
  ): void {
    const next = Math.max(-1, Math.min(index, this.count - 1));
    if (next === this.activeIndex) {
      if (next >= 0 && !this.tip) this.placeTip();
      return;
    }
    this.activeIndex = next;
    this.placeTip();
    this.emit<WarSparklineActiveDetail>('active-change', {
      index: next,
      point: this.detail(next),
      source,
    });
    if (source !== 'group') {
      if (next >= 0) this.say(next);
      for (const other of groups.get(this.group) ?? [])
        if (other !== this) other.setActive(next, 'group');
    }
  }

  private placeTip(): void { placeTip(getSparklineHost(this)); }

  /** Keeps the rendered tooltip inside the viewport or the boundary element. */
  private fitTip(): void { fitTip(getSparklineHost(this)); }

  private say(index: number): void { say(getSparklineHost(this), index); }

  private nearest(event: { clientX: number; clientY: number }): number { return nearest(getSparklineHost(this), event); }

  private engage(): void { engage(getSparklineHost(this)); }

  private leave(source: 'pointer' | 'keyboard' | 'touch'): void { leave(getSparklineHost(this), source); }

  private readonly onMove = (event: PointerEvent): void => onMove(getSparklineHost(this), event);

  private readonly onDown = (event: PointerEvent): void => onDown(getSparklineHost(this), event);

  private readonly onUp = (event: PointerEvent): void => onUp(getSparklineHost(this), event);

  private readonly onClick = (event: MouseEvent): void => onClick(getSparklineHost(this), event);

  private onKey(event: KeyboardEvent): void { onKey(getSparklineHost(this), event); }

  /** The generated or custom text summary of the data. */
  getSummary(): string { return getSummary(getSparklineHost(this)); }

  private summaryText(): string { return summaryText(getSparklineHost(this)); }

  private formatCount(count: number): string { return formatCount(getSparklineHost(this), count); }

  /** Replaces texts, for example after a language pack was loaded. */
  setMessages(messages: Partial<WarSparklineMessages>): void { setMessages(getSparklineHost(this), messages); }

  /** Switches between the chart and a data table. */
  showTable(show = true): void { showTable(getSparklineHost(this), show); }

  /** Plays one tone per point, pitch following the value. Call it from a user action. */
  async play(): Promise<number> { return play(getSparklineHost(this)); }

  /** Stops the sound. */
  stop(): void { stop(getSparklineHost(this)); }

  /** Value of a `--war-sparkline-*` token as computed on this element. */
  getToken(name: string): string { return getToken(getSparklineHost(this), name); }

  setTheme(theme: WarSparklineTheme | ''): void { setTheme(getSparklineHost(this), theme); }

  /** The `--war-sparkline-*` tokens set on this instance. */
  exportTheme(): WarSparklineThemeFile { return exportTheme(getSparklineHost(this)); }

  /** Applies an exported theme; throws a readable error for invalid files. */
  importTheme(file: string | WarSparklineThemeFile): void { importTheme(getSparklineHost(this), file); }

  /** Index and host-relative position of a drawn point, equal for both backends. */
  getPointAt(index: number,): (WarSparklinePointDetail & { px: number; py: number }) | null { return getPointAt(getSparklineHost(this), index); }

  /** Resolves when no update, appended point or worker job is pending. */
  async whenIdle(): Promise<void> { return whenIdle(getSparklineHost(this)); }

  /** Short hash of the drawing; equal data and settings give equal values. */
  checksum(): string { return checksum(getSparklineHost(this)); }

  /** Timings of the last render. Nothing leaves the page. */
  getMetrics(): WarSparklineMetrics { return getMetrics(getSparklineHost(this)); }

  private get resolvedTheme(): 'light' | 'dark' | 'high-contrast' | '' { return resolvedTheme(getSparklineHost(this)); }

  private themeChanged(): void { themeChanged(getSparklineHost(this)); }

  private applied: string[] = [];

  /** Writes theme, brand and size tokens on the host without touching author styles. */
  private applyTokens(): void { applyTokens(getSparklineHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getSparklineHost(this), changed); }

  protected override updated(changed: PropertyValues): void {
    totalRenders++;
    this.metrics.renders++;
    const has = (key: string) => changed.has(key as keyof WarSparkline);
    if (has('group')) this.joinGroup();
    if (has('dataSource')) this.subscribeSource();
    if (has('paused')) this.resume();
    if (has('theme') && changed.get('theme') !== undefined) this.themeChanged();
    this.applyTokens();
    const interactive = this.interactive && this.focusable && !this.decorative;
    if (interactive && !this.hasAttribute('tabindex')) {
      this.tabIndex = 0;
      this.tabIndexSet = true;
    } else if (!interactive && this.tabIndexSet) {
      this.removeAttribute('tabindex');
      this.tabIndexSet = false;
    }
    this.toggleAttribute('data-crisp', this.crisp);
    this.toggleAttribute('data-transition', this.themeTransition);
    const motion = this.motion !== 'none' && !this.testMode;
    this.toggleAttribute('data-animate', motion);
    this.toggleAttribute(
      'data-respect-motion',
      this.motion !== 'full' &&
        (WarUIConfig.get().respectReducedMotion ?? this.respectReducedMotion),
    );
    if (this.forcedColors) this.contrastMode = 'forced';
    if (has('activeIndex') && this.activeIndex >= 0 && !this.tip)
      this.placeTip();
    if (!this.interactive && this.tip) this.tip = null;
    this.fitTip();
    if (this.usesCanvas) this.paint();
    const problem = this.visible ? this.problem() : '';
    if (problem !== this.errorCause) {
      this.errorCause = problem;
      if (problem)
        this.emit<WarSparklineErrorDetail>('data-error', {
          cause: problem,
          message: this.error || this.text.empty,
        });
    }
    if (this.metricsMarks)
      performance.mark(`war-sparkline:${this.uid}:rendered`, {
        detail: this.getMetrics(),
      });
  }

  protected override performUpdate(): void {
    const start = performance.now();
    super.performUpdate();
    this.metrics.render = performance.now() - start;
  }

  private get usesCanvas(): boolean { return usesCanvas(getSparklineHost(this)); }

  private paint(): void { paint(getSparklineHost(this)); }

  private renderShapes() { return renderShapes(getSparklineHost(this)); }

  private renderActive() { return renderActive(getSparklineHost(this)); }

  private labelFor(edge: 'start' | 'end') { return labelFor(getSparklineHost(this), edge); }

  private renderTrend() { return renderTrend(getSparklineHost(this)); }

  protected override render() { return render(getSparklineHost(this)); }
}

defineWarElement('sparkline', WarSparkline);

declare global {
  interface HTMLElementTagNameMap {
    'war-sparkline': WarSparkline;
  }
}
