import {
  html,
  nothing,
  svg,
  type PropertyDeclarations,
  type SVGTemplateResult,
} from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import {
  field,
  seriesColor,
  toNumber,
  WarChartElement,
  type ChartBox,
} from './chart-element.js';
import type {
  WarChartMark,
  WarChartState,
  WarChartTableData,
} from './chart-types.js';
import {
  buildTree,
  flatten,
  groupSmall,
  nestRecords,
  type WarHierarchyNode,
} from './hierarchy.js';

export type WarHierarchyColorMode =
  'branch' | 'level' | 'category' | 'scale' | 'change';
export type WarHierarchyLabels = 'name' | 'value' | 'percent' | 'all' | 'none';
export interface WarHierarchyNote {
  key: string;
  text: string;
}
export interface WarHierarchyView extends WarChartState {
  root: string;
  collapsed: string[];
  search: string;
  zoom: number;
}

/** Shared behaviour of the charts that draw a tree. */
export abstract class WarHierarchyElement extends WarChartElement {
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

  /** Whole tree, before the root and depth limits. */
  protected tree: WarHierarchyNode[] = [];
  protected nodes = new Map<string, WarHierarchyNode>();
  /** Top nodes of the drawn part of the tree. */
  protected shown: WarHierarchyNode[] = [];
  private warnings: string[] = [];
  private reported = '';
  private earlier = new Map<string, number>();
  private pointers = new Map<number, { x: number; y: number }>();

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
    this.sort = 'desc';
    this.height = 320;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listen = (type: string, run: (event: PointerEvent) => void) => {
      const handler = (event: Event) => run(event as PointerEvent);
      root.addEventListener(type, handler, { passive: false });
      this.disposables.add(() => root.removeEventListener(type, handler));
    };
    const spread = () => {
      const [a, b] = [...this.pointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    listen('pointerdown', (e) =>
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }),
    );
    listen('pointermove', (e) => {
      const last = this.pointers.get(e.pointerId);
      if (!this.zoomable || !last) return;
      const distance = spread();
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (distance) this.zoomBy(spread() / distance);
      else if (this.zoom > 1) {
        this.panX += e.clientX - last.x;
        this.panY += e.clientY - last.y;
      }
    });
    for (const type of ['pointerup', 'pointercancel'])
      listen(type, (e) => this.pointers.delete(e.pointerId));
    listen('wheel', (e) => {
      if (!this.zoomable) return;
      e.preventDefault();
      this.zoomBy((e as unknown as WheelEvent).deltaY < 0 ? 1.2 : 1 / 1.2);
    });
  }

  zoomBy(factor: number): void {
    this.zoom = Math.min(8, Math.max(1, this.zoom * factor));
    if (this.zoom === 1) this.panX = this.panY = 0;
  }

  private fields() {
    return {
      id: this.idField,
      parent: this.parentField,
      label: this.labelField,
      value: this.valueField,
      children: this.childrenField,
      groupBy: this.groupBy,
      branchValue: this.branchValue,
    };
  }

  private keeps(node: WarHierarchyNode): boolean {
    if (node.value < this.minValue) return false;
    return (
      !this.categories || this.categories.includes(this.categoryOf(node) ?? '')
    );
  }

  private categoryOf(node: WarHierarchyNode): string | undefined {
    return field(node.raw, this.categoryField) as string | undefined;
  }

  /** Drops filtered leaves and re-adds the branches above them. */
  private filtered(list: WarHierarchyNode[]): WarHierarchyNode[] {
    return list.flatMap((n) => {
      if (!n.children.length) return this.keeps(n) ? [n] : [];
      const children = this.filtered(n.children);
      return children.length
        ? [{ ...n, children, value: children.reduce((s, c) => s + c.value, 0) }]
        : [];
    });
  }

  private ordered(list: WarHierarchyNode[]): WarHierarchyNode[] {
    const next = list.map((n) => ({
      ...n,
      children: this.ordered(n.children),
    }));
    if (this.sort === 'none') return next;
    const collator = new Intl.Collator(this.resolvedLocale, { numeric: true });
    return next.sort((a, b) =>
      this.sort === 'label'
        ? collator.compare(a.label, b.label)
        : (this.sort === 'asc' ? 1 : -1) * (a.value - b.value),
    );
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.warnings = [];
    const f = this.fields();
    this.tree = buildTree(
      nestRecords(records, f, this.warnings),
      f,
      this.edits,
      this.warnings,
    );
    this.earlier = new Map(
      this.compareData
        ? flatten(
            buildTree(nestRecords(this.compareData, f, []), f, new Map(), []),
          ).map((n) => [n.key, n.value])
        : [],
    );
    let list =
      this.minValue || this.categories ? this.filtered(this.tree) : this.tree;
    if (this.otherBelow)
      list = groupSmall(list, this.otherBelow, this.text.other);
    list = this.ordered(list);
    this.nodes = new Map(flatten(list).map((n) => [n.key, n]));
    const root = this.nodes.get(this.rootKey);
    const base = root?.depth ?? 0;
    const limit = (own: WarHierarchyNode[]): WarHierarchyNode[] =>
      own.map((n) => ({
        ...n,
        children:
          (this.maxDepth && n.depth - base >= this.maxDepth) ||
          this.collapsedKeys.includes(n.key)
            ? []
            : limit(n.children),
      }));
    this.shown = limit(root ? [root] : list);
    const total = this.shown.reduce((s, n) => s + n.value, 0) || 1;
    const branches = this.tree.map((n) => n.key);
    const drawn = flatten(this.shown);
    const measures = drawn
      .filter((n) => !n.children.length)
      .map((n) => this.measureOf(n));
    const low = Math.min(...measures);
    const high = Math.max(...measures);
    const categories = [
      ...new Set(
        [...this.nodes.values()].flatMap((n) => this.categoryOf(n) ?? []),
      ),
    ];
    const marks = drawn.map((node): WarChartMark => {
      const mark: WarChartMark = {
        key: node.key,
        label: node.label,
        value: node.value,
        percent: (node.value / total) * 100,
        color: String((field(node.raw, this.colorField) as string) ?? ''),
        raw: node.raw,
      };
      const at = branches.indexOf(node.branch);
      let color = seriesColor(at < 0 ? branches.length : at);
      if (this.colorMode === 'level') color = seriesColor(node.depth - 1);
      else if (this.colorMode === 'category')
        color = seriesColor(categories.indexOf(this.categoryOf(node) ?? ''));
      else if (this.colorMode === 'scale' || this.colorMode === 'change')
        color = this.ramp(this.measureOf(node), low, high);
      else if (node.depth > 1)
        color = `color-mix(in srgb, ${color} ${Math.max(45, 100 - (node.depth - 1) * 22)}%, var(--war-color-surface))`;
      const threshold = [...(this.thresholds ?? [])]
        .sort((a, b) => b.from - a.from)
        .find((t) => this.measureOf(node) >= t.from);
      const own = Array.isArray(this.colors)
        ? this.colors[(at < 0 ? 0 : at) % this.colors.length]
        : this.colors?.[node.key];
      mark.color = threshold?.color ?? (own || mark.color || color);
      return mark;
    });
    const report = this.warnings.join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.getWarnings() });
    this.reported = report;
    return marks;
  }

  /** The number that colours a node. */
  private measureOf(node: WarHierarchyNode): number {
    if (this.colorMode === 'change') {
      const was = this.earlier.get(node.key);
      return was ? ((node.value - was) / was) * 100 : 0;
    }
    if (!this.measureField) return node.value;
    const own = toNumber(field(node.raw, this.measureField));
    if (own !== null) return own;
    const total = node.children.reduce((s, c) => s + c.value, 0) || 1;
    return node.children.reduce(
      (s, c) => s + this.measureOf(c) * (c.value / total),
      0,
    );
  }

  private ramp(value: number, low: number, high: number): string {
    const diverging =
      this.colorMode === 'change' || this.midpoint !== undefined;
    const colors =
      this.scaleColors ??
      (diverging
        ? [
            'var(--war-color-danger)',
            'var(--war-color-surface)',
            'var(--war-color-success)',
          ]
        : ['var(--war-color-surface)', 'var(--war-color-primary)']);
    const mix = (a: string, b: string, t: number) =>
      `color-mix(in srgb, ${b} ${Math.round(Math.max(0, Math.min(1, t)) * 100)}%, ${a})`;
    if (!diverging || colors.length < 3)
      return mix(colors[0]!, colors.at(-1)!, (value - low) / (high - low || 1));
    const middle = this.midpoint ?? 0;
    const reach = Math.max(high - middle, middle - low) || 1;
    return value < middle
      ? mix(colors[1]!, colors[0]!, (middle - value) / reach)
      : mix(colors[1]!, colors[2]!, (value - middle) / reach);
  }

  protected override legendKey(mark: WarChartMark): string {
    return this.nodes.get(mark.key)?.branch ?? mark.key;
  }

  protected override legendEntries() {
    return this.tree.map((n, index) => ({
      index,
      label: n.label,
      color: seriesColor(index),
      hidden: this.hiddenKeys.includes(n.key),
      active: this.active === n.key,
      value: this.legendValues ? this.formatValue(n.value) : undefined,
    }));
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    return this.earlier.get(mark.key);
  }

  /** Labels from the top branch down to the node. */
  pathOf(key: string): string[] {
    const path: string[] = [];
    for (let n = this.nodes.get(key); n; n = this.nodes.get(n.parent))
      path.unshift(n.label);
    return path;
  }

  private parentShare(key: string): number {
    const node = this.nodes.get(key);
    if (!node) return 0;
    const parent =
      this.nodes.get(node.parent)?.value ??
      this.tree.reduce((s, n) => s + n.value, 0);
    return (node.value / (parent || 1)) * 100;
  }

  protected override describe(mark: WarChartMark): string {
    const node = this.nodes.get(mark.key);
    const target = toNumber(field(mark.raw, this.targetField));
    const note = this.notes?.find((n) => n.key === mark.key);
    return [
      `${this.pathOf(mark.key).join(' › ')}: ${this.formatValue(mark.value)}`,
      `${this.formatPercent(this.parentShare(mark.key))} of parent`,
      `${this.formatPercent(mark.percent ?? 0)} of total`,
      node?.children.length ? this.countText(node.children.length) : '',
      target === null
        ? ''
        : `target ${this.formatValue(target)} ${mark.value >= target ? 'met' : 'missed'}`,
      this.isAnomaly(mark.key) ? 'unusual value' : '',
      note?.text ?? '',
      this.delta(mark).replace(/^, /, ''),
    ]
      .filter(Boolean)
      .join(', ');
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    const compare = !!this.compareData;
    const round = (v: number) => Math.round(v * 100) / 100;
    return {
      header: [
        this.text.item,
        this.text.value,
        '% of parent',
        this.text.share,
        ...(compare ? [this.text.previous] : []),
      ],
      rows: this.visible().map((m) => ({
        key: m.key,
        datum: m.raw,
        category: this.pathOf(m.key).join(' › '),
        values: [
          m.value,
          round(this.parentShare(m.key)),
          round(m.percent ?? 0),
          ...(compare ? [this.compareValue(m) ?? null] : []),
        ],
      })),
    };
  }

  /** Problems found in the data. */
  getWarnings(): string[] {
    return [...this.warnings];
  }

  /** A copy of one node of the tree. */
  getNode(key: string): WarHierarchyNode | undefined {
    const node = this.nodes.get(key);
    return node && { ...node, children: [...node.children] };
  }

  /** Keys of the nodes whose label contains the text. */
  find(text: string): string[] {
    const wanted = text.toLocaleLowerCase(this.resolvedLocale);
    return wanted
      ? [...this.nodes.values()]
          .filter((n) =>
            n.label.toLocaleLowerCase(this.resolvedLocale).includes(wanted),
          )
          .map((n) => n.key)
      : [];
  }

  /** Replaces the value of a leaf without touching `data`. */
  setValue(key: string, value: number): void {
    this.edits = new Map(this.edits).set(key, value);
  }

  resetValues(): void {
    this.edits = new Map();
  }

  /** The largest leaves. */
  top(count = 5): { key: string; label: string; value: number }[] {
    return flatten(this.shown)
      .filter((n) => !n.children.length)
      .sort((a, b) => b.value - a.value)
      .slice(0, count)
      .map(({ key, label, value }) => ({ key, label, value }));
  }

  /** How few leaves make up the total. */
  concentration(): { leaves: number; for80: number; topShare: number } {
    const values = this.top(Infinity).map((n) => n.value);
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let sum = 0;
    const for80 = values.findIndex((v) => (sum += v) >= total * 0.8) + 1;
    return {
      leaves: values.length,
      for80,
      topShare: ((values[0] ?? 0) / total) * 100,
    };
  }

  isAnomaly(key: string): boolean {
    const node = this.nodes.get(key);
    if (!this.anomaly || !node || node.children.length) return false;
    const peers = (this.nodes.get(node.parent)?.children ?? this.tree).filter(
      (n) => n.key !== key,
    );
    if (peers.length < 2) return false;
    const mean = peers.reduce((s, n) => s + n.value, 0) / peers.length;
    const spread = Math.sqrt(
      peers.reduce((s, n) => s + (n.value - mean) ** 2, 0) / peers.length,
    );
    return Math.abs(node.value - mean) > this.anomaly * (spread || 1);
  }

  /** Plain sentences about the drawn tree. */
  getInsights(): string[] {
    const [first] = this.top(1);
    if (!first) return [];
    const total = this.shown.reduce((s, n) => s + n.value, 0) || 1;
    const c = this.concentration();
    const branch = [...this.shown].sort((a, b) => b.value - a.value)[0]!;
    return [
      `Total ${this.formatValue(total)} across ${c.leaves} leaves.`,
      `${branch.label} is the largest branch with ${this.formatPercent((branch.value / total) * 100)}.`,
      `${first.label} is the largest leaf with ${this.formatPercent(c.topShare)}.`,
      `${c.for80} leaves make up 80% of the total.`,
    ];
  }

  /** Draws the node as the whole chart; an empty key returns to the top. */
  zoomTo(key: string): void {
    this.rootKey = key;
    this.zoom = 1;
    this.panX = this.panY = 0;
    this.emit('drill', { path: this.pathOf(key) });
    if (key) this.focusItem(key);
  }

  override drillDown(key: string): boolean {
    if (key === this.rootKey || !this.nodes.get(key)?.children.length)
      return false;
    this.zoomTo(key);
    return true;
  }

  override drillUp(): void {
    if (this.rootKey) this.zoomTo(this.nodes.get(this.rootKey)?.parent ?? '');
  }

  protected override activate(mark: WarChartMark, extend = false): void {
    if (!this.emit('item-click', this.detail(mark), { cancelable: true }))
      return;
    if (this.zoomOnClick && this.drillDown(mark.key)) return;
    if (this.zoomOnClick && mark.key === this.rootKey) return this.drillUp();
    this.select(mark.key, extend);
  }

  toggleCollapse(key: string): void {
    this.collapsedKeys = this.collapsedKeys.includes(key)
      ? this.collapsedKeys.filter((k) => k !== key)
      : [...this.collapsedKeys, key];
  }

  override getState(): WarHierarchyView {
    return {
      ...super.getState(),
      root: this.rootKey,
      collapsed: [...this.collapsedKeys],
      search: this.search,
      zoom: this.zoom,
    };
  }

  override setState(state: Partial<WarHierarchyView>): void {
    super.setState(state);
    if (state.root !== undefined) this.rootKey = state.root;
    if (state.collapsed) this.collapsedKeys = [...state.collapsed];
    if (state.search !== undefined) this.search = state.search;
    if (state.zoom !== undefined) this.zoom = state.zoom;
  }

  /** The view as a query string for a link. */
  toQuery(): string {
    return `view=${encodeURIComponent(JSON.stringify(this.getState()))}`;
  }

  fromQuery(query: string): void {
    const text = new URLSearchParams(query).get('view');
    if (text) this.setState(JSON.parse(text) as Partial<WarHierarchyView>);
  }

  /** Arrows walk the tree: up to the parent, down to a child, sideways. */
  private walk(event: KeyboardEvent): void {
    const key = (event.target as SVGElement).closest<SVGElement>('.mark')
      ?.dataset['key'];
    const node = key === undefined ? undefined : this.nodes.get(key);
    if (!node) return;
    if (event.key === '+' || event.key === '-') {
      if (this.nodes.get(node.key)?.children.length)
        this.toggleCollapse(node.key);
    } else {
      const siblings = this.nodes.get(node.parent)?.children ?? this.shown;
      const at = siblings.findIndex((n) => n.key === node.key);
      const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const back = forward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
      const next =
        event.key === 'ArrowUp'
          ? node.parent
          : event.key === 'ArrowDown'
            ? node.children[0]?.key
            : event.key === forward
              ? siblings[(at + 1) % siblings.length]?.key
              : event.key === back
                ? siblings[(at - 1 + siblings.length) % siblings.length]?.key
                : undefined;
      if (next === undefined) return;
      if (next && this.visible().some((m) => m.key === next))
        this.focusItem(next);
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /** The nodes of `shown` that are not hidden by the legend. */
  protected visibleTree(marks: WarChartMark[]): WarHierarchyNode[] {
    const keys = new Set(marks.map((m) => m.key));
    const keep = (list: WarHierarchyNode[]): WarHierarchyNode[] =>
      list
        .filter((n) => keys.has(n.key))
        .map((n) => ({
          ...n,
          value: this.shownValueOf(n),
          children: keep(n.children),
        }));
    return keep(this.shown);
  }

  private shownValueOf(node: WarHierarchyNode): number {
    return this.shownValue({
      key: node.key,
      value: node.value,
    } as WarChartMark);
  }

  /** Label text of a node, following `labels`. */
  protected labelOf(mark: WarChartMark): string {
    if (this.labels === 'none') return '';
    const value = this.formatValue(mark.value);
    const percent = this.formatPercent(mark.percent ?? 0);
    const flag = this.isAnomaly(mark.key) ? '⚠ ' : '';
    const noted = this.notes?.some((n) => n.key === mark.key) ? ' ✎' : '';
    const collapsed = this.collapsedKeys.includes(mark.key) ? '▸ ' : '';
    const text = {
      name: mark.label,
      value,
      percent,
      all: `${mark.label} ${value} (${percent})`,
    }[this.labels];
    return `${collapsed}${flag}${text}${noted}`;
  }

  /** Wraps one node with the search, emphasis and target states. */
  protected nodeMark(
    mark: WarChartMark,
    index: number,
    content: SVGTemplateResult,
  ): SVGTemplateResult {
    const hit =
      !this.search ||
      mark.label
        .toLocaleLowerCase(this.resolvedLocale)
        .includes(this.search.toLocaleLowerCase(this.resolvedLocale));
    const target = toNumber(field(mark.raw, this.targetField));
    const strong = this.emphasis.includes(mark.key);
    const missed = target !== null && mark.value < target;
    return svg`<g style=${cssomStyle({
      opacity: hit ? '1' : '0.25',
      '--node-stroke':
        strong || missed || this.isAnomaly(mark.key)
          ? 'var(--war-color-on-surface)'
          : 'var(--war-color-surface)',
      '--node-width': `${strong || missed || this.isAnomaly(mark.key) ? Math.max(3, this.borderWidth) : this.borderWidth}`,
      '--node-dash': missed ? '4 3' : 'none',
    })}>${this.mark(mark, index, content)}</g>`;
  }

  protected shapeStyle(mark: WarChartMark, index: number): string {
    return `fill:${this.fill(mark, index)};stroke:var(--node-stroke);stroke-width:var(--node-width);stroke-dasharray:var(--node-dash);${this.shadow ? 'filter:drop-shadow(0 2px 3px color-mix(in srgb, var(--war-color-on-surface) 45%, transparent))' : ''}`;
  }

  protected abstract drawTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[];

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult {
    const shapes = this.drawTree(this.visibleTree(marks), marks, box);
    const cx = box.width / 2;
    const cy = box.height / 2;
    return svg`<g
      part="viewport"
      @keydown=${(e: KeyboardEvent) => this.walk(e)}
      transform="translate(${cx + this.panX} ${cy + this.panY}) scale(${this.zoom}) translate(${-cx} ${-cy})"
    >${shapes}</g>`;
  }

  override render() {
    const root = this.nodes.get(this.rootKey);
    const crumbs = this.pathOf(this.rootKey);
    const hovered = this.lineage && this.active ? this.pathOf(this.active) : [];
    const chosen = this.nodes.get(this.selected.at(-1) ?? '');
    const box = cssomStyle({
      'font-size': '0.85em',
      'margin-block': '0.25rem',
    });
    return html`${
      root
        ? html`<nav part="breadcrumb" aria-label=${this.text.back} style=${box}>
            <button type="button" @click=${() => this.zoomTo('')}>
              ${this.text.all}
            </button>
            ${crumbs.map((label, i) => {
              let node = root;
              for (let up = crumbs.length - 1 - i; up > 0; up--)
                node = this.nodes.get(node.parent)!;
              const key = node.key;
              return html` ›
                <button
                  type="button"
                  aria-current=${key === this.rootKey ? 'location' : 'false'}
                  @click=${() => this.zoomTo(key)}
                >
                  ${label}
                </button>`;
            })}
          </nav>`
        : nothing
    }${super.render()}${
      this.lineage
        ? html`<p part="lineage" style=${box}>${hovered.join(' › ') || '–'}</p>`
        : nothing
    }${
      this.topList
        ? html`<ol part="top-list" style=${box}>
            ${this.top(this.topList).map(
              (n) =>
                html`<li>
                  <bdi>${n.label}: ${this.formatValue(n.value)}</bdi>
                </li>`,
            )}
          </ol>`
        : nothing
    }${
      this.insights
        ? html`<ul part="insights" style=${box}>
            ${this.getInsights().map((line) => html`<li>${line}</li>`)}
          </ul>`
        : nothing
    }${
      this.details && chosen
        ? html`<dl part="details" style=${box}>
            ${[
              ['Path', this.pathOf(chosen.key).join(' › ')],
              [this.text.value, this.formatValue(chosen.value)],
              ...Object.entries((chosen.raw ?? {}) as Record<string, unknown>)
                .filter(([, v]) => typeof v !== 'object')
                .map(([k, v]) => [k, String(v as string)]),
            ].map(
              ([k, v]) =>
                html`<dt class="strong">${k}</dt>
                  <dd><bdi>${v}</bdi></dd>`,
            )}
          </dl>`
        : nothing
    }`;
  }
}
