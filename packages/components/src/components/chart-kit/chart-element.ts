/**
 * Base of the pie, scatter, radar and funnel charts: data, formatting, legend,
 * tooltip, selection, keyboard, data table, states, theming and export.
 * Subclasses only turn records into marks and draw them.
 */
import { themes } from '@warlockcode/warui-themes';
import {
  html,
  nothing,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { toCsv, toSvgText } from '../bar-chart/bar-chart-serialize.js';
import {
  renderLegend,
  type LegendEntry,
} from '../bar-chart/bar-chart-legend.js';
import { readPoints } from '../sparkline/sparkline-core.js';
import {
  chartFeatureLoaders,
  exportTokens,
  type ChartExportFeature,
  type WarChartFeature,
} from './chart-features.js';
import { chartMessages } from './chart-messages.js';
import { chartStyles } from './chart-styles.js';
import type {
  WarChartExportKind,
  WarChartFrame,
  WarChartItemDetail,
  WarChartLegendPosition,
  WarChartMark,
  WarChartMessages,
  WarChartSelectionMode,
  WarChartSort,
  WarChartState,
  WarChartTable,
  WarChartTableData,
  WarChartTheme,
  WarChartThreshold,
  WarChartWritingMode,
} from './chart-types.js';

const tokens = ['primary', 'success', 'warning', 'danger', 'info', 'secondary'];

/** Theme token colours; later rounds are mixed with the surface so they stay distinct. */
export function seriesColor(index: number): string {
  const base = `var(--war-color-${tokens[index % tokens.length]})`;
  const round = Math.floor(index / tokens.length) % 3;
  const own = round
    ? `color-mix(in srgb, ${base} ${100 - round * 30}%, var(--war-color-on-surface))`
    : base;
  return `var(--war-chart-color-${(index % 12) + 1}, ${own})`;
}

/** A finite number from a number or numeric string in any digits, else `null`. */
export const toNumber = (value: unknown): number | null =>
  readPoints([value])[0]!.y;

export const field = (record: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown> | undefined)?.[key],
      record,
    );

export interface ChartBox {
  width: number;
  height: number;
}

export abstract class WarChartElement extends WarElement {
  static override styles = [WarElement.styles, chartStyles];

  static override properties: PropertyDeclarations = {
    data: { attribute: 'data', type: Object },
    labelField: { type: String, attribute: 'label-field' },
    valueField: { type: String, attribute: 'value-field' },
    colorField: { type: String, attribute: 'color-field' },
    childrenField: { type: String, attribute: 'children-field' },
    colors: { attribute: false },
    thresholds: { attribute: false },
    sort: { type: String },
    aggregate: { type: String },
    heading: { type: String },
    subheading: { type: String },
    caption: { type: String },
    label: { type: String },
    description: { type: String },
    width: { type: Number },
    height: { type: Number },
    legend: { type: String },
    legendValues: { type: Boolean, attribute: 'legend-values' },
    legendFormat: { attribute: false },
    noLegendToggle: { type: Boolean, attribute: 'no-legend-toggle' },
    hiddenKeys: { attribute: false },
    highlightKeys: { attribute: false },
    noTooltip: { type: Boolean, attribute: 'no-tooltip' },
    pinTooltip: { type: Boolean, attribute: 'pin-tooltip' },
    tooltipFormat: { attribute: false },
    selectionMode: { type: String, attribute: 'selection-mode' },
    selected: { attribute: false },
    table: { type: String },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
    source: { attribute: false },
    frames: { attribute: false },
    frame: { type: Number },
    frameDuration: { type: Number, attribute: 'frame-duration' },
    compareData: { attribute: false },
    unit: { type: String },
    valueFormat: { attribute: false },
    formatter: { attribute: false },
    locale: { type: String },
    messages: { attribute: false },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    noAnimation: { type: Boolean, attribute: 'no-animation' },
    duration: { type: Number },
    stagger: { type: Number },
    patterns: { type: Boolean },
    gradient: { type: Boolean },
    exportName: { type: String, attribute: 'export-name' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    lazy: { type: Boolean },
    featureState: { state: true },
    measured: { state: true },
    tip: { state: true },
    active: { state: true },
    focusKey: { state: true },
    drillPath: { state: true },
    tableOpen: { state: true },
    announcement: { state: true },
    playing: { state: true },
    sourceData: { state: true },
    sourceState: { state: true },
    progress: { state: true },
    failure: { state: true },
  };

  /** Records, numbers or `[label, value]` pairs. */
  declare data: unknown[];
  declare labelField: string;
  declare valueField: string;
  declare colorField: string;
  declare childrenField: string;
  /** Colour by label or key, or a list used in order. */
  declare colors: Record<string, string> | string[] | undefined;
  declare thresholds: WarChartThreshold[] | undefined;
  declare sort: WarChartSort;
  /** Groups raw rows that share a label. */
  declare aggregate: 'none' | 'sum' | 'count' | 'average';
  declare heading: string;
  declare subheading: string;
  declare caption: string;
  /** Accessible name; the heading when empty. */
  declare label: string;
  declare description: string;
  declare width: number | undefined;
  declare height: number;
  declare legend: WarChartLegendPosition;
  declare legendValues: boolean;
  declare legendFormat: ((label: string, index: number) => string) | undefined;
  declare noLegendToggle: boolean;
  declare hiddenKeys: string[];
  declare highlightKeys: string[];
  declare noTooltip: boolean;
  declare pinTooltip: boolean;
  declare tooltipFormat: ((mark: WarChartMark) => string) | undefined;
  declare selectionMode: WarChartSelectionMode;
  declare selected: string[];
  declare table: WarChartTable;
  declare loading: boolean;
  declare error: string;
  declare emptyText: string;
  /** Loads the records; rejects to show the error state with a retry button. */
  declare source: ((signal: AbortSignal) => Promise<unknown[]>) | undefined;
  declare frames: WarChartFrame[] | undefined;
  declare frame: number;
  declare frameDuration: number;
  /** Records of an earlier period, matched by label. */
  declare compareData: unknown[] | undefined;
  declare unit: string;
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  declare formatter: ((value: number) => string) | undefined;
  declare locale: string;
  declare messages: Partial<WarChartMessages> | undefined;
  declare theme: WarChartTheme | '';
  declare density: 'compact' | 'normal' | 'comfortable' | '';
  declare noAnimation: boolean;
  declare duration: number;
  declare stagger: number;
  declare patterns: boolean;
  declare gradient: boolean;
  declare exportName: string;
  /** Writing mode of the labels and legend; horizontal when empty. */
  declare writingMode: WarChartWritingMode;
  /** Line height of the text, as a multiplier. */
  declare lineHeight: number | undefined;
  /** Loads rarely used features (export, print) on first use; false loads them at once. */
  declare lazy: boolean;
  declare private featureState: '' | 'loading' | 'error';

  declare private measured: number;
  declare private tip: {
    key: string;
    x: number;
    y: number;
    pinned: boolean;
  } | null;
  declare protected active: string;
  declare private focusKey: string;
  declare protected drillPath: string[];
  declare private tableOpen: boolean;
  declare private announcement: string;
  declare private playing: boolean;
  declare private sourceData: unknown[] | undefined;
  declare private sourceState: '' | 'loading' | 'error';
  declare private progress: number;
  declare private failure: string;

  protected marks: WarChartMark[] = [];
  private readonly opened = new Map<string, unknown[]>();
  private previous = new Map<string, number>();
  private target = new Map<string, number>();
  private frameId = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private abort: AbortController | undefined;
  private anchor = '';
  private idle: (() => void)[] = [];
  private appliedTheme: string[] = [];
  private readonly features = new Map<
    WarChartFeature,
    Promise<ChartExportFeature>
  >();
  private readonly loadedFeatureSet = new Set<WarChartFeature>();
  protected readonly uid = `war-chart-${Math.random().toString(36).slice(2, 8)}`;

  constructor() {
    super();
    this.data = [];
    this.labelField = 'label';
    this.valueField = 'value';
    this.colorField = 'color';
    this.childrenField = 'children';
    this.sort = 'none';
    this.aggregate = 'none';
    this.heading = '';
    this.subheading = '';
    this.caption = '';
    this.label = '';
    this.description = '';
    this.height = 260;
    this.legend = 'bottom';
    this.legendValues = false;
    this.noLegendToggle = false;
    this.hiddenKeys = [];
    this.highlightKeys = [];
    this.noTooltip = false;
    this.pinTooltip = false;
    this.selectionMode = 'none';
    this.selected = [];
    this.table = 'hidden';
    this.loading = false;
    this.error = '';
    this.emptyText = '';
    this.frame = 0;
    this.frameDuration = 1200;
    this.unit = '';
    this.locale = '';
    this.theme = '';
    this.density = '';
    this.noAnimation = false;
    this.duration = 400;
    this.stagger = 0;
    this.patterns = false;
    this.gradient = false;
    this.exportName = '{title}-{date}';
    this.writingMode = '';
    this.lazy = true;
    this.featureState = '';
    this.measured = 0;
    this.tip = null;
    this.active = '';
    this.focusKey = '';
    this.drillPath = [];
    this.tableOpen = false;
    this.announcement = '';
    this.playing = false;
    this.sourceState = '';
    this.progress = 1;
    this.failure = '';
  }

  /** Turns the current records into marks. */
  protected abstract buildMarks(records: unknown[]): WarChartMark[];
  /** Draws the visible marks. */
  protected abstract draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult | SVGTemplateResult[];

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(([entry]) => {
        const next = Math.round(entry!.contentRect.width);
        if (next && next !== this.measured) this.measured = next;
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && this.tip) this.tip = null;
    };
    this.ownerDocument.addEventListener('keydown', escape);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', escape),
    );
    this.disposables.add(() => {
      this.pause();
      this.settle();
      this.abort?.abort();
    });
  }

  /** Fetches `source` again. */
  async reload(): Promise<void> {
    if (!this.source) return;
    this.abort?.abort();
    const abort = (this.abort = new AbortController());
    this.sourceState = 'loading';
    try {
      const records = await this.source(abort.signal);
      if (abort.signal.aborted) return;
      this.sourceData = records;
      this.sourceState = '';
      this.emit('load', { count: records.length });
    } catch (error) {
      if (abort.signal.aborted) return;
      this.sourceState = 'error';
      this.emit('data-error', { message: String(error) });
    }
  }

  private records(): unknown[] {
    let records =
      this.frames?.[this.frame]?.data ?? this.sourceData ?? this.data;
    if (!Array.isArray(records)) records = [];
    for (const [depth, key] of this.drillPath.entries()) {
      const node = records.find(
        (r, i) =>
          String((field(r, this.labelField) as string) ?? i + 1) === key,
      );
      // Groups made by the chart itself are not in the data.
      records =
        (field(node, this.childrenField) as unknown[]) ??
        this.opened.get(this.drillPath.slice(0, depth + 1).join('\n')) ??
        [];
    }
    return this.aggregate === 'none' ? records : this.grouped(records);
  }

  private grouped(records: unknown[]): unknown[] {
    const groups = new Map<string, number[]>();
    for (const mark of this.readRecords(records)) {
      const values = groups.get(mark.label) ?? [];
      if (this.aggregate === 'count' || Number.isFinite(mark.value))
        values.push(mark.value);
      groups.set(mark.label, values);
    }
    return [...groups].map(([label, values]) => {
      const sum = values.reduce((a, b) => a + b, 0);
      const value =
        this.aggregate === 'count'
          ? values.length
          : this.aggregate === 'average'
            ? sum / values.length
            : sum;
      return [label, value];
    });
  }

  /** Reads label, value, colour and children from any supported record shape. */
  protected readRecords(records: unknown[]): WarChartMark[] {
    return records.map((raw, index) => {
      const pair = Array.isArray(raw) ? raw : null;
      const object = typeof raw === 'object' && raw !== null && !pair;
      const label = String(
        (pair ? pair[0] : object ? field(raw, this.labelField) : undefined) ??
          index + 1,
      );
      const value = toNumber(
        pair ? pair[1] : object ? field(raw, this.valueField) : raw,
      );
      const children = object ? field(raw, this.childrenField) : undefined;
      return {
        key: label,
        label,
        value: value ?? NaN,
        color: object
          ? String((field(raw, this.colorField) as string) ?? '')
          : '',
        children: Array.isArray(children) ? children : undefined,
        raw,
      };
    });
  }

  protected sortMarks(marks: WarChartMark[]): WarChartMark[] {
    if (this.sort === 'none') return marks;
    const collator = new Intl.Collator(this.resolvedLocale, { numeric: true });
    return [...marks].sort((a, b) =>
      this.sort === 'label'
        ? collator.compare(a.label, b.label)
        : (this.sort === 'asc' ? 1 : -1) * (a.value - b.value),
    );
  }

  protected colorFor(mark: Partial<WarChartMark>, index: number): string {
    const threshold = [...(this.thresholds ?? [])]
      .sort((a, b) => b.from - a.from)
      .find((t) => (mark.value ?? NaN) >= t.from);
    if (threshold) return threshold.color;
    const own = Array.isArray(this.colors)
      ? this.colors[index % this.colors.length]
      : this.colors?.[mark.key ?? ''];
    return own || mark.color || seriesColor(index);
  }

  get resolvedLocale(): string {
    const wanted =
      this.locale ||
      closestAttribute(this, 'lang') ||
      WarUIConfig.get().locale ||
      'en';
    try {
      return Intl.getCanonicalLocales(wanted)[0] ?? 'en';
    } catch {
      return 'en';
    }
  }

  protected get text(): WarChartMessages {
    return chartMessages(this.resolvedLocale, this.messages);
  }

  /** A value in the chart's locale and format, with its unit. */
  formatValue(value: number): string {
    if (this.formatter) return this.formatter(value);
    if (!Number.isFinite(value)) return '–';
    const text = new Intl.NumberFormat(
      this.resolvedLocale,
      this.valueFormat,
    ).format(value);
    return this.unit ? `${text} ${this.unit}` : text;
  }

  protected formatPercent(percent: number, digits = 1): string {
    return new Intl.NumberFormat(this.resolvedLocale, {
      style: 'percent',
      maximumFractionDigits: digits,
    }).format(percent / 100);
  }

  /** Plural-aware count of the visible items. */
  countText(count: number): string {
    const one =
      new Intl.PluralRules(this.resolvedLocale).select(count) === 'one';
    return (one ? this.text.itemsOne : this.text.itemsOther).replace(
      '{count}',
      new Intl.NumberFormat(this.resolvedLocale).format(count),
    );
  }

  /** Spoken description of one mark. */
  protected describe(mark: WarChartMark): string {
    const share =
      mark.percent === undefined ? '' : `, ${this.formatPercent(mark.percent)}`;
    return `${mark.series ? `${mark.series}, ` : ''}${mark.label}: ${this.formatValue(mark.value)}${share}${this.delta(mark)}`;
  }

  /** Change against `compareData`, as text, or an empty string. */
  protected delta(mark: WarChartMark): string {
    const before = this.compareValue(mark);
    if (before === undefined) return '';
    const change = mark.value - before;
    const sign = change > 0 ? '+' : '';
    return `, ${this.text.change} ${sign}${this.formatValue(change)}`;
  }

  protected compareValue(mark: WarChartMark): number | undefined {
    if (!this.compareData) return undefined;
    return this.readRecords(this.compareData).find(
      (m) => m.label === mark.label,
    )?.value;
  }

  protected detail(mark: WarChartMark): WarChartItemDetail {
    const { key, label, value, percent, series, raw } = mark;
    return { key, label, value, percent, series, raw };
  }

  /** Legend key of a mark: its series when there are several. */
  protected legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }

  protected visible(): WarChartMark[] {
    return this.marks.filter(
      (m) =>
        !this.hiddenKeys.includes(this.legendKey(m)) &&
        !this.hiddenKeys.includes(m.key),
    );
  }

  protected legendEntries(): LegendEntry[] {
    const seen = new Map<string, WarChartMark>();
    for (const mark of this.marks)
      if (!seen.has(this.legendKey(mark))) seen.set(this.legendKey(mark), mark);
    return [...seen].map(([key, mark], index) => ({
      index,
      label: mark.series ?? mark.label,
      color: mark.color,
      hidden: this.hiddenKeys.includes(key),
      active: this.active === key,
      value:
        this.legendValues && !mark.series
          ? this.formatValue(mark.value)
          : undefined,
    }));
  }

  /** The data behind the drawing; the table, CSV and JSON all use it. */
  getTableData(): WarChartTableData {
    const text = this.text;
    const share = this.marks.some((m) => m.percent !== undefined);
    const compare = !!this.compareData;
    return {
      header: [
        text.item,
        text.value,
        ...(share ? [text.share] : []),
        ...(compare ? [text.previous] : []),
      ],
      rows: this.marks.map((m) => ({
        key: m.key,
        datum: m.raw,
        category: m.series ? `${m.series} · ${m.label}` : m.label,
        values: [
          Number.isFinite(m.value) ? m.value : null,
          ...(share ? [Math.round((m.percent ?? 0) * 100) / 100] : []),
          ...(compare ? [this.compareValue(m) ?? null] : []),
        ],
      })),
    };
  }

  /** Copies of the marks currently drawn. */
  getItems(): WarChartItemDetail[] {
    return this.visible().map((m) => this.detail(m));
  }

  protected say(message: string): void {
    this.announcement = message;
  }

  /** Shows or hides a legend entry. */
  toggleItem(key: string, show = this.hiddenKeys.includes(key)): void {
    if (
      !this.emit('legend-toggle', { key, visible: show }, { cancelable: true })
    )
      return;
    this.hiddenKeys = show
      ? this.hiddenKeys.filter((k) => k !== key)
      : [...this.hiddenKeys, key];
    this.say(
      (show ? this.text.shown : this.text.hidden).replace('{label}', key),
    );
  }

  /** Selects a mark by key, following `selectionMode`; `extend` selects a range. */
  select(key: string, extend = false): void {
    if (this.selectionMode === 'none') return;
    let next: string[];
    const multiple = this.selectionMode === 'multiple';
    if (multiple && extend && this.anchor) {
      const keys = this.visible().map((m) => m.key);
      const [a, b] = [keys.indexOf(this.anchor), keys.indexOf(key)].sort(
        (x, y) => x - y,
      );
      next = [...new Set([...this.selected, ...keys.slice(a, b! + 1)])];
    } else {
      this.anchor = key;
      next = this.selected.includes(key)
        ? this.selected.filter((k) => k !== key)
        : multiple
          ? [...this.selected, key]
          : [key];
    }
    this.setSelection(next);
  }

  protected setSelection(keys: string[]): void {
    this.selected = keys;
    this.say(
      keys.length
        ? this.text.selected.replace('{label}', keys.join(', '))
        : this.text.cleared,
    );
    this.emit('selection-change', {
      selected: keys,
      items: this.marks
        .filter((m) => keys.includes(m.key))
        .map((m) => this.detail(m)),
    });
  }

  clearSelection(): void {
    if (this.selected.length) this.setSelection([]);
  }

  /** Opens the children of a mark. */
  drillDown(key: string): boolean {
    const children = this.marks.find((m) => m.key === key)?.children;
    if (!children?.length) return false;
    const path = [...this.drillPath, key];
    this.opened.set(path.join('\n'), children);
    this.goTo(path);
    return true;
  }

  drillUp(): void {
    if (this.drillPath.length) this.goTo(this.drillPath.slice(0, -1));
  }

  private goTo(path: string[]): void {
    this.drillPath = path;
    this.tip = null;
    this.focusKey = '';
    this.say(path.at(-1) ?? this.text.all);
    this.emit('drill', { path });
  }

  focusItem(key: string): void {
    this.focusKey = key;
    void this.updateComplete.then(() =>
      this.markNode(key)?.focus({ preventScroll: false }),
    );
  }

  getState(): WarChartState {
    return {
      hidden: [...this.hiddenKeys],
      selected: [...this.selected],
      path: [...this.drillPath],
      frame: this.frame,
    };
  }

  setState(state: Partial<WarChartState>): void {
    if (state.hidden) this.hiddenKeys = [...state.hidden];
    if (state.selected) this.selected = [...state.selected];
    if (state.path) this.drillPath = [...state.path];
    if (state.frame !== undefined) this.frame = state.frame;
  }

  play(): void {
    if (this.timer || !this.frames?.length) return;
    this.playing = true;
    this.timer = setInterval(() => {
      this.showFrame((this.frame + 1) % this.frames!.length);
    }, this.frameDuration);
  }

  pause(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.playing = false;
  }

  private showFrame(frame: number): void {
    this.frame = frame;
    this.emit('frame-change', { frame, label: this.frames?.[frame]?.label });
  }

  private get svgElement(): SVGSVGElement {
    const node = this.renderRoot.querySelector('svg');
    if (!node) throw new Error('The chart has nothing to export');
    return node;
  }

  toSVG(): string {
    return toSvgText(this.svgElement, {
      title: this.heading || undefined,
      caption: this.caption || undefined,
    });
  }

  /**
   * Loads a rarely used feature the first time it is needed; `featureState`
   * shows a placeholder meanwhile and a plain message when loading fails.
   */
  protected importFeature(name: WarChartFeature): Promise<ChartExportFeature> {
    return chartFeatureLoaders[name]();
  }

  async loadFeature(
    name: WarChartFeature = 'export',
  ): Promise<ChartExportFeature> {
    let pending = this.features.get(name);
    if (!pending) {
      this.featureState = 'loading';
      pending = Promise.resolve().then(() => this.importFeature(name));
      this.features.set(name, pending);
    }
    try {
      const feature = await pending;
      this.loadedFeatureSet.add(name);
      this.featureState = '';
      return feature;
    } catch (error) {
      this.features.delete(name);
      this.loadedFeatureSet.delete(name);
      this.featureState = 'error';
      this.emit('feature-error', { feature: name, message: String(error) });
      throw error;
    }
  }

  /** Names of the features that are loaded now. */
  get loadedFeatures(): WarChartFeature[] {
    return [...this.loadedFeatureSet];
  }

  /** All design tokens the chart reads, as `--name: value;` lines. */
  exportTokens(): string {
    return exportTokens(this);
  }

  async toPNG(scale = 2): Promise<Blob> {
    const feature = await this.loadFeature('export');
    return feature.toPng(this.toSVG(), scale);
  }

  toCSV(): string {
    const { header, rows } = this.getTableData();
    return toCsv(header, rows);
  }

  async download(kind: WarChartExportKind = 'png'): Promise<void> {
    const type = {
      svg: 'image/svg+xml',
      csv: 'text/csv',
      json: 'application/json',
    };
    const feature = await this.loadFeature('export');
    const blob =
      kind === 'png'
        ? await this.toPNG()
        : new Blob(
            [
              kind === 'svg'
                ? this.toSVG()
                : kind === 'csv'
                  ? this.toCSV()
                  : JSON.stringify(this.getItems(), null, 2),
            ],
            { type: type[kind] },
          );
    feature.download(
      blob,
      feature.fileName(
        { fileName: this.exportName },
        this.heading || 'chart',
        kind,
      ),
    );
  }

  print(): void {
    const title = this.heading || this.text.chart;
    const svgText = this.toSVG();
    void this.loadFeature('export')
      .then((feature) => feature.printSvg(svgText, title))
      .catch(() => undefined);
  }

  /** Resolves when rendering and value transitions have finished. */
  async whenIdle(): Promise<void> {
    await this.updateComplete;
    if (this.progress < 1)
      await new Promise<void>((resolve) => this.idle.push(resolve));
    await this.updateComplete;
  }

  private settle(): void {
    cancelAnimationFrame?.(this.frameId);
    this.progress = 1;
    for (const resolve of this.idle.splice(0)) resolve();
  }

  private get moves(): boolean {
    return (
      !this.noAnimation &&
      this.duration > 0 &&
      typeof requestAnimationFrame === 'function' &&
      !this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches
    );
  }

  private tween(): void {
    const start = performance.now();
    cancelAnimationFrame(this.frameId);
    this.progress = 0;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / this.duration));
      if (t >= 1) return this.settle();
      this.progress = t;
      this.frameId = requestAnimationFrame(step);
    };
    this.frameId = requestAnimationFrame(step);
  }

  /** The value to draw now, between the previous and the new one. */
  protected shownValue(mark: WarChartMark): number {
    const from = this.previous.get(mark.key);
    if (from === undefined || this.progress >= 1) return mark.value;
    const eased = 1 - (1 - this.progress) ** 3;
    return from + (mark.value - from) * eased;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('source') && this.source) void this.reload();
    if (changed.has('source') && !this.source) this.sourceData = undefined;
    if (changed.has('data') && changed.get('data') !== undefined)
      this.drillPath = [];
    if (changed.has('theme')) this.applyTheme();
    if (changed.has('lineHeight')) {
      if (this.lineHeight)
        this.style.setProperty(
          '--war-chart-line-height',
          String(this.lineHeight),
        );
      else this.style.removeProperty('--war-chart-line-height');
    }
    if (changed.has('lazy') && !this.lazy && this.isConnected)
      void this.loadFeature().catch(() => undefined);
    try {
      this.marks = this.buildMarks(this.records());
      this.failure = '';
    } catch (error) {
      this.marks = [];
      this.failure = String(error);
      this.emit('data-error', { message: this.failure });
    }
    const values = new Map(this.marks.map((m) => [m.key, m.value]));
    const differs = [...values].some(
      ([key, value]) =>
        this.target.has(key) && !Object.is(this.target.get(key), value),
    );
    if (differs) {
      this.previous = this.target;
      if (this.moves) this.tween();
    }
    this.target = values;
  }

  private applyTheme(): void {
    for (const name of this.appliedTheme) this.style.removeProperty(name);
    this.appliedTheme = [];
    const dark = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    ).matches;
    const name = this.theme === 'auto' ? (dark ? 'dark' : 'light') : this.theme;
    const palette = (themes as Record<string, Record<string, string>>)[name];
    for (const [key, value] of Object.entries(palette ?? {})) {
      this.style.setProperty(`--war-color-${key}`, value);
      this.appliedTheme.push(`--war-color-${key}`);
    }
    if (this.hasUpdated) this.emit('theme-change', { theme: name });
  }

  private markNode(key: string): SVGGElement | undefined {
    return [...this.renderRoot.querySelectorAll<SVGGElement>('.mark')].find(
      (node) => node.dataset['key'] === key,
    );
  }

  /** Wraps the shapes of one mark with its semantics and states. */
  protected mark(
    mark: WarChartMark,
    index: number,
    content: SVGTemplateResult | SVGTemplateResult[],
    transform = '',
  ): SVGTemplateResult {
    const selected = this.selected.includes(mark.key);
    const marks = this.visible();
    const current = marks.some((m) => m.key === this.focusKey)
      ? this.focusKey
      : marks[0]?.key;
    const highlighted = this.highlightKeys.length
      ? this.highlightKeys
      : this.active
        ? [this.active]
        : [];
    const lit =
      highlighted.includes(mark.key) ||
      highlighted.includes(this.legendKey(mark));
    const dim =
      (highlighted.length > 0 && !lit) ||
      (this.selected.length > 0 && !selected);
    const button = this.selectionMode !== 'none' || !!mark.children?.length;
    return svg`<g class="mark ${selected ? 'selected' : ''} ${lit ? 'active' : ''} ${dim ? 'dim' : ''}"
      part="mark ${selected ? 'mark-selected' : ''}"
      data-key=${mark.key}
      data-testid="mark"
      style=${cssomStyle({ '--index': String(index) })}
      transform=${transform || nothing}
      tabindex=${mark.key === current ? 0 : -1}
      role=${button ? 'button' : 'img'}
      aria-pressed=${this.selectionMode !== 'none' ? String(selected) : nothing}
      aria-label=${this.describe(mark)}>${content}</g>`;
  }

  /** `fill` of a mark, with its pattern or gradient when asked. */
  protected fill(mark: WarChartMark, index: number): string {
    return this.patterns || this.gradient
      ? `url(#${this.uid}-${index})`
      : mark.color;
  }

  private defs(marks: WarChartMark[]) {
    if (this.gradient)
      return svg`<defs>${marks.map(
        (
          m,
          i,
        ) => svg`<linearGradient id="${this.uid}-${i}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="color-mix(in srgb, ${m.color} 65%, var(--war-color-surface))"></stop>
          <stop offset="1" stop-color=${m.color}></stop></linearGradient>`,
      )}</defs>`;
    if (!this.patterns) return nothing;
    const motifs = [
      'M0 8L8 0',
      'M0 0L8 8',
      'M0 4H8',
      'M4 0V8',
      'M0 4H8M4 0V8',
      'M3 3h2v2h-2Z',
    ];
    return svg`<defs>${marks.map(
      (
        m,
        i,
      ) => svg`<pattern id="${this.uid}-${i}" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill=${m.color}></rect>
        <path d=${motifs[i % motifs.length]!} stroke="var(--war-color-surface)" stroke-width="1.5" fill="none"></path></pattern>`,
    )}</defs>`;
  }

  private markFrom(event: Event): WarChartMark | undefined {
    const node = (event.target as Element).closest?.<SVGGElement>('.mark');
    return node
      ? this.marks.find((m) => m.key === node.dataset['key'])
      : undefined;
  }

  private tipAt(key: string, pinned = false): void {
    const node = this.markNode(key);
    const plot = this.renderRoot.querySelector('.plot');
    if (!node || !plot) return;
    const box = (node.querySelector('.shape') ?? node).getBoundingClientRect();
    const origin = plot.getBoundingClientRect();
    this.tip = {
      key,
      x: box.x + box.width / 2 - origin.x,
      y: box.y + box.height / 2 - origin.y,
      pinned,
    };
  }

  /** Shows the tooltip of a mark; `pinned` keeps it until Escape. */
  showTooltip(key: string, pinned = false): void {
    this.active = key;
    this.tipAt(key, pinned);
  }

  hideTooltip(): void {
    this.tip = null;
    this.active = '';
  }

  private over(event: Event): void {
    const mark = this.markFrom(event);
    if (!mark || this.active === mark.key) return;
    this.active = mark.key;
    if (!this.tip?.pinned) this.tipAt(mark.key);
    this.emit('item-hover', this.detail(mark));
  }

  private out(): void {
    this.active = '';
    if (!this.tip?.pinned) this.tip = null;
  }

  protected activate(mark: WarChartMark, extend = false): void {
    if (!this.emit('item-click', this.detail(mark), { cancelable: true }))
      return;
    if (this.pinTooltip) this.tipAt(mark.key, true);
    if (!this.drillDown(mark.key)) this.select(mark.key, extend);
  }

  private press(event: MouseEvent): void {
    const mark = this.markFrom(event);
    if (!mark) return this.hideTooltip();
    this.focusKey = mark.key;
    this.activate(mark, event.shiftKey);
  }

  private menu(event: Event, mark: WarChartMark): void {
    const box = this.markNode(mark.key)?.getBoundingClientRect();
    const x =
      (event as MouseEvent).clientX || (box ? box.x + box.width / 2 : 0);
    const y =
      (event as MouseEvent).clientY || (box ? box.y + box.height / 2 : 0);
    if (
      !this.emit(
        'item-menu',
        { ...this.detail(mark), x, y },
        { cancelable: true },
      )
    )
      event.preventDefault();
  }

  private key(event: KeyboardEvent): void {
    const mark = this.markFrom(event);
    if (!mark) return;
    const keys = this.visible().map((m) => m.key);
    const at = keys.indexOf(mark.key);
    const rtl = this.direction === 'rtl';
    const step = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: 1,
      ArrowUp: -1,
    }[event.key];
    let next: string | undefined;
    if (step !== undefined)
      next = keys[(at + step + keys.length) % keys.length];
    else if (event.key === 'Home') next = keys[0];
    else if (event.key === 'End') next = keys.at(-1);
    else if (event.key === 'Enter' || event.key === ' ')
      this.activate(mark, event.shiftKey);
    else if (event.key === 'Escape') {
      if (this.tip) this.hideTooltip();
      else if (this.selected.length) this.clearSelection();
      else this.drillUp();
    } else if (event.key === 'Backspace') this.drillUp();
    else if (
      event.key === 'ContextMenu' ||
      (event.shiftKey && event.key === 'F10')
    )
      this.menu(event, mark);
    else return;
    event.preventDefault();
    if (next === undefined) return;
    if (event.shiftKey && this.selectionMode === 'multiple') {
      this.anchor ||= mark.key;
      this.select(next, true);
    }
    this.focusItem(next);
  }

  private focused(event: Event): void {
    const mark = this.markFrom(event);
    if (!mark) return;
    this.focusKey = mark.key;
    this.active = mark.key;
    this.tipAt(mark.key);
  }

  /** Content of the tooltip of a mark. */
  protected tooltipContent(mark: WarChartMark): unknown {
    if (this.tooltipFormat) return this.tooltipFormat(mark);
    return html`<span
        class="swatch"
        style=${cssomStyle({ background: mark.color })}
      ></span>
      <strong>${mark.series ? `${mark.series} · ` : ''}${mark.label}</strong>
      <div>
        <bdi>${this.formatValue(mark.value)}</bdi>${
          mark.percent === undefined
            ? nothing
            : html` · <bdi>${this.formatPercent(mark.percent)}</bdi>`
        }${this.delta(mark)}
      </div>`;
  }

  private renderTooltip() {
    const tip = this.tip;
    const mark = tip && this.marks.find((m) => m.key === tip.key);
    if (!tip || !mark || this.noTooltip) return nothing;
    return html`<div
      class="tooltip ${tip.pinned ? 'pinned' : ''}"
      part="tooltip"
      role="tooltip"
      style=${cssomStyle({ left: `${tip.x}px`, top: `${tip.y}px` })}
    >
      ${this.tooltipContent(mark)}
    </div>`;
  }

  private renderTable() {
    const open = this.table === 'visible' || this.tableOpen;
    const { header, rows } = this.getTableData();
    return html`${
        this.table === 'toggle'
          ? html`<button
              type="button"
              part="table-toggle"
              aria-expanded=${open}
              @click=${() => (this.tableOpen = !this.tableOpen)}
            >
              ${open ? this.text.hideTable : this.text.showTable}
            </button>`
          : nothing
      }
      <table class=${open ? '' : 'sr-only'} part="table">
        <caption class="sr-only">
          ${this.label || this.heading || this.text.chart}
        </caption>
        <thead>
          <tr>
            ${header.map((h) => html`<th scope="col">${h}</th>`)}
          </tr>
        </thead>
        <tbody>
          ${rows.slice(0, 500).map(
            (row) =>
              html`<tr
                class=${this.selected.includes(row.key) ? 'selected' : ''}
              >
                <th scope="row"><bdi>${row.category}</bdi></th>
                ${row.values.map(
                  (v, i) =>
                    html`<td>
                      <bdi
                        >${v === null ? '–' : header[i + 1] === this.text.share ? this.formatPercent(v) : this.formatValue(v)}</bdi
                      >
                    </td>`,
                )}
              </tr>`,
          )}
        </tbody>
      </table>`;
  }

  private renderState(kind: 'loading' | 'error' | 'empty') {
    const text = this.text;
    return html`<div
      class="state"
      part="state ${kind}"
      style=${cssomStyle({ 'min-block-size': `${this.height}px` })}
      role=${kind === 'error' ? 'alert' : 'status'}
    >
      <slot name=${kind}>
        ${kind === 'loading' ? html`<span class="spinner" aria-hidden="true"></span>` : nothing}
        <span
          >${
            kind === 'error'
              ? this.error || text.error
              : kind === 'loading'
                ? text.loading
                : this.emptyText || text.empty
          }</span
        >
        ${
          kind === 'error' && this.source
            ? html`<button type="button" @click=${() => void this.reload()}>
                ${text.retry}
              </button>`
            : nothing
        }
      </slot>
    </div>`;
  }

  /** Size of the drawing in pixels. */
  protected plotBox(): ChartBox {
    const side = this.legend === 'start' || this.legend === 'end';
    const available = this.measured || 360;
    const width =
      this.width ?? Math.max(120, side ? available * 0.65 : available);
    return { width: Math.round(width), height: this.height };
  }

  /** True when there is nothing to draw; the empty state is shown instead. */
  protected hasNoData(): boolean {
    return !this.marks.some((m) => Number.isFinite(m.value));
  }

  override render() {
    const text = this.text;
    const state =
      this.loading || this.sourceState === 'loading'
        ? 'loading'
        : this.error || this.failure || this.sourceState === 'error'
          ? 'error'
          : this.hasNoData()
            ? 'empty'
            : '';
    const box = this.plotBox();
    const name = this.label || this.heading || text.chart;
    const marks = state ? [] : this.visible();
    const entries = this.legendEntries();
    return html`<figure
      class="head"
      part="chart"
      dir=${this.getAttribute('dir') ?? nothing}
    >
      ${
        this.heading || this.subheading
          ? html`<div part="header">
              <p class="title" part="title">${this.heading}</p>
              <p class="subtitle head" part="subtitle">${this.subheading}</p>
            </div>`
          : nothing
      }
      <slot name="header"></slot>
      <slot name="toolbar"></slot>
      ${
        this.drillPath.length
          ? html`<nav class="crumbs" part="breadcrumb">
              <button type="button" @click=${() => this.drillUp()}>
                ${text.back}
              </button>
              <span>${[text.all, ...this.drillPath].join(' / ')}</span>
            </nav>`
          : nothing
      }
      ${
        state
          ? this.renderState(state)
          : html`<div class="body ${this.legend}">
              <div class="plot" part="plot">
                <svg
                  class=${this.noAnimation ? '' : 'entering'}
                  part="svg"
                  width=${box.width}
                  height=${box.height}
                  viewBox="0 0 ${box.width} ${box.height}"
                  style=${cssomStyle({
                    '--war-chart-duration': `${this.duration}ms`,
                    '--war-chart-stagger': `${this.stagger}ms`,
                  })}
                  role="group"
                  aria-label="${name}, ${this.countText(marks.length)}"
                  aria-describedby=${this.description ? 'description' : nothing}
                  @pointerover=${(e: Event) => this.over(e)}
                  @pointerleave=${() => this.out()}
                  @focusin=${(e: Event) => this.focused(e)}
                  @focusout=${() => this.out()}
                  @click=${(e: MouseEvent) => this.press(e)}
                  @keydown=${(e: KeyboardEvent) => this.key(e)}
                  @contextmenu=${(e: Event) => {
                    const mark = this.markFrom(e);
                    if (mark) this.menu(e, mark);
                  }}
                >
                  ${this.defs(marks)} ${this.draw(marks, box)}
                </svg>
                <slot name="center"></slot>
                ${this.renderTooltip()}
              </div>
              ${
                this.legend === 'none' || !entries.length
                  ? nothing
                  : renderLegend(
                      entries,
                      {
                        title: undefined,
                        toggle: !this.noLegendToggle,
                        orientation:
                          this.legend === 'start' || this.legend === 'end'
                            ? 'vertical'
                            : 'horizontal',
                        overflow: entries.length > 12 ? 'scroll' : undefined,
                        formatter: this.legendFormat,
                      },
                      {
                        select: (i) =>
                          this.toggleItem(this.entryKey(entries[i]!)),
                        highlight: (i) =>
                          (this.active =
                            i === undefined ? '' : this.entryKey(entries[i]!)),
                      },
                    )
              }
            </div>`
      }
      ${
        this.frames?.length
          ? html`<div class="player" part="player">
              <button
                type="button"
                @click=${() => (this.playing ? this.pause() : this.play())}
              >
                ${this.playing ? text.pause : text.play}
              </button>
              <input
                type="range"
                min="0"
                max=${this.frames.length - 1}
                .value=${String(this.frame)}
                aria-label=${text.frame}
                aria-valuetext=${this.frames[this.frame]?.label ?? ''}
                @input=${(e: Event) =>
                  this.showFrame(Number((e.target as HTMLInputElement).value))}
              />
              <output>${this.frames[this.frame]?.label}</output>
            </div>`
          : nothing
      }
      ${
        this.caption
          ? html`<figcaption class="caption" part="caption">
              ${this.caption}
            </figcaption>`
          : nothing
      }
      <slot name="footer"></slot>
      ${state ? nothing : this.renderTable()}
      <p class="sr-only" id="description">${this.description}</p>
      <p class="sr-only" role="status" aria-live="polite">
        ${this.announcement}
      </p>
      ${
        this.featureState
          ? html`<p class="feature" part="feature" role="status">
              ${
                this.featureState === 'loading'
                  ? text.featureLoading
                  : text.featureError
              }
            </p>`
          : nothing
      }
    </figure>`;
  }

  private entryKey(entry: LegendEntry): string {
    const mark = this.marks.find((m) => (m.series ?? m.label) === entry.label);
    return mark ? this.legendKey(mark) : entry.label;
  }
}
