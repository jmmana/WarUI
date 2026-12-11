import {
  css,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  field,
  seriesColor,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  backLinks,
  countCrossings,
  layoutSankey,
  type SankeyLayout,
  type WarSankeyDiagramAlign,
} from './sankey-layout.js';

export type WarSankeyDiagramLinkColor =
  'source' | 'target' | 'gradient' | 'neutral';
export type WarSankeyDiagramOrientation = 'horizontal' | 'vertical';
export type WarSankeyDiagramLabels = 'outside' | 'inside' | 'none';
export type WarSankeyDiagramPercent = 'none' | 'node' | 'total';

export interface WarSankeyDiagramNode {
  id: string;
  name?: string;
  color?: string;
  group?: string;
  target?: number;
  [field: string]: unknown;
}

export interface WarSankeyDiagramLink {
  id: string;
  source: string;
  target: string;
  value: number;
  raw: unknown;
}

export interface WarSankeyDiagramMetric {
  key: string;
  label: string;
  incoming: number;
  outgoing: number;
  net: number;
  /** Share of the incoming flow that continues, from 0 to 100. */
  conversion: number | undefined;
  loss: number;
}

export interface WarSankeyDiagramIssue {
  kind: 'invalid-value' | 'self-link' | 'missing-end' | 'cycle';
  message: string;
}

export interface WarSankeyDiagramUsage {
  selections: number;
  linkClicks: number;
  edits: number;
  searches: number;
}

const str = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

const clip = (text: string, room: number): string =>
  text.length > room ? `${text.slice(0, room - 1)}…` : text;

/**
 * Sankey diagram: weighted flows between nodes in columns. Links come from
 * `data` as records, `[source, target, value]` triples or a tree.
 *
 * @element war-sankey-diagram
 * @fires {CustomEvent} war-item-click - A node was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a node.
 * @fires {CustomEvent} war-item-menu - Context menu of a node was requested (cancelable).
 * @fires {CustomEvent} war-link-click - A link was clicked (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A category is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-layout-change - A node was moved by hand.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One node.
 * @csspart link - A flow between two nodes.
 * @csspart node-label - The name of a node.
 * @csspart link-label - The value written on a link.
 * @csspart annotation - A note next to a node.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First node colour (up to 12).
 */
export class WarSankeyDiagram extends WarChartElement {
  static override styles = [
    ...WarChartElement.styles,
    css`
      @keyframes war-sankey-flow {
        to {
          stroke-dashoffset: -28;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .link.flow {
          animation: none !important;
        }
      }
    `,
  ];

  static override properties: PropertyDeclarations = {
    nodes: { attribute: false },
    sourceField: { type: String, attribute: 'source-field' },
    targetField: { type: String, attribute: 'target-field' },
    groupField: { type: String, attribute: 'group-field' },
    mergeParallel: { type: Boolean, attribute: 'merge-parallel' },
    collapsed: { attribute: false },
    expandable: { type: Boolean },
    brush: { type: Boolean },
    minValue: { type: Number, attribute: 'min-value' },
    align: { type: String },
    orientation: { type: String, reflect: true },
    nodeWidth: { type: Number, attribute: 'node-width' },
    nodePadding: { type: Number, attribute: 'node-padding' },
    iterations: { type: Number },
    curvature: { type: Number },
    linkColor: { type: String, attribute: 'link-color' },
    linkOpacity: { type: Number, attribute: 'link-opacity' },
    labels: { type: String },
    nodeValues: { type: Boolean, attribute: 'node-values' },
    linkValues: { type: Boolean, attribute: 'link-values' },
    percent: { type: String },
    netFlow: { type: Boolean, attribute: 'net-flow' },
    rates: { type: Boolean },
    wrapLabels: { type: Boolean, attribute: 'wrap-labels' },
    fontSize: { type: Number, attribute: 'font-size' },
    borders: { type: Boolean },
    flow: { type: Boolean },
    compact: { type: Boolean },
    draggable: { type: Boolean },
    positions: { attribute: false },
    traceOnSelect: { type: Boolean, attribute: 'trace-on-select' },
    anomalies: { type: Boolean },
    annotations: { attribute: false },
    zoom: { type: Number },
    pan: { attribute: false },
    selectedLinks: { attribute: false },
    editVersion: { state: true },
  };

  /** Node records with a name, colour, group or any field of your own. */
  declare nodes: WarSankeyDiagramNode[] | undefined;
  declare sourceField: string;
  declare targetField: string;
  /** Node field whose value picks the colour and legend entry. */
  declare groupField: string;
  /** Adds the values of links with the same two ends. */
  declare mergeParallel: boolean;
  /** Groups drawn as one node each; flows inside a group are hidden. */
  declare collapsed: string[];
  /** A collapsed group opens when its node is activated. */
  declare expandable: boolean;
  /** Enables range selection with selectRange(). */
  declare brush: boolean;
  /** Links with a smaller value are left out. */
  declare minValue: number;
  declare align: WarSankeyDiagramAlign;
  declare orientation: WarSankeyDiagramOrientation;
  declare nodeWidth: number;
  declare nodePadding: number;
  /** Passes that move nodes towards their neighbours to reduce crossings. */
  declare iterations: number;
  /** How far the ribbons stay straight before bending, from 0 to 1. */
  declare curvature: number;
  declare linkColor: WarSankeyDiagramLinkColor;
  declare linkOpacity: number;
  declare labels: WarSankeyDiagramLabels;
  declare nodeValues: boolean;
  declare linkValues: boolean;
  declare percent: WarSankeyDiagramPercent;
  /** Adds the difference between inflow and outflow to each label. */
  declare netFlow: boolean;
  /** Adds the share of the inflow that continues. */
  declare rates: boolean;
  declare wrapLabels: boolean;
  declare fontSize: number;
  declare borders: boolean;
  /** Animates dashes along the links. */
  declare flow: boolean;
  /** Smaller nodes and tighter padding for many nodes. */
  declare compact: boolean;
  declare draggable: boolean;
  /** Offset across the flow of nodes that were placed by hand. */
  declare positions: Record<string, number>;
  /** Highlights everything upstream and downstream of the activated node. */
  declare traceOnSelect: boolean;
  /** Outlines links whose value is far from the others. */
  declare anomalies: boolean;
  declare annotations: { key: string; text: string }[] | undefined;
  declare zoom: number;
  declare pan: [number, number];
  declare selectedLinks: string[];
  declare private editVersion: number;

  private links: WarSankeyDiagramLink[] = [];
  private names = new Map<string, WarSankeyDiagramNode>();
  private issueList: WarSankeyDiagramIssue[] = [];
  private reported = '';
  private layout: SankeyLayout | undefined;
  private shown: WarSankeyDiagramLink[] = [];
  private baseline: unknown[] | undefined;
  private usage: WarSankeyDiagramUsage = {
    selections: 0,
    linkClicks: 0,
    edits: 0,
    searches: 0,
  };
  private compareCache:
    { data: unknown[]; totals: Map<string, number> } | undefined;
  private traceLinks = new Set<string>();
  private geometry = { left: 10, top: 10, length: 300, breadth: 200 };

  constructor() {
    super();
    this.sourceField = 'source';
    this.targetField = 'target';
    this.groupField = 'group';
    this.mergeParallel = false;
    this.collapsed = [];
    this.expandable = false;
    this.brush = false;
    this.minValue = 0;
    this.align = 'justify';
    this.orientation = 'horizontal';
    this.nodeWidth = 14;
    this.nodePadding = 14;
    this.iterations = 8;
    this.curvature = 0.5;
    this.linkColor = 'source';
    this.linkOpacity = 0.4;
    this.labels = 'outside';
    this.nodeValues = false;
    this.linkValues = false;
    this.percent = 'none';
    this.netFlow = false;
    this.rates = false;
    this.wrapLabels = false;
    this.fontSize = 11;
    this.borders = false;
    this.flow = false;
    this.compact = false;
    this.draggable = false;
    this.positions = {};
    this.traceOnSelect = false;
    this.anomalies = false;
    this.zoom = 1;
    this.pan = [0, 0];
    this.selectedLinks = [];
    this.editVersion = 0;
    this.legend = 'none';
    this.height = 360;
  }

  /** Problems found in the current records. */
  get issues(): WarSankeyDiagramIssue[] {
    return [...this.issueList];
  }

  /** The links that are drawn, with their values. */
  getLinks(): WarSankeyDiagramLink[] {
    return this.shown.map((l) => ({ ...l }));
  }

  // Data

  private parse(records: unknown[]): {
    links: WarSankeyDiagramLink[];
    issues: WarSankeyDiagramIssue[];
    nodes: Map<string, WarSankeyDiagramNode>;
  } {
    const issues: WarSankeyDiagramIssue[] = [];
    const out: WarSankeyDiagramLink[] = [];
    const nodes = new Map<string, WarSankeyDiagramNode>();
    for (const n of this.nodes ?? [])
      nodes.set(String(n.id), { ...n, id: String(n.id) });
    const need = (id: string) => {
      if (!nodes.has(id)) nodes.set(id, { id });
    };
    const push = (s: unknown, t: unknown, v: unknown, raw: unknown) => {
      const source = str(s);
      const target = str(t);
      const value = toNumber(v);
      if (!source || !target)
        return void issues.push({
          kind: 'missing-end',
          message: 'A link has no source or no target and is ignored',
        });
      if (source === target)
        return void issues.push({
          kind: 'self-link',
          message: `${source} links to itself and is ignored`,
        });
      if (value === null || !Number.isFinite(value) || value <= 0)
        return void issues.push({
          kind: 'invalid-value',
          message: `${source} to ${target}: the value is not a positive number`,
        });
      need(source);
      need(target);
      out.push({ id: '', source, target, value, raw });
    };
    const tree = (record: unknown, parent: string | undefined): number => {
      const name = str(field(record, 'name') ?? field(record, 'id'));
      const kids = field(record, this.childrenField);
      const own = toNumber(field(record, this.valueField));
      const sum = Array.isArray(kids)
        ? kids.reduce<number>((s, k) => s + tree(k, name), 0)
        : 0;
      const value = own ?? sum;
      if (parent) push(parent, name, value, record);
      return value;
    };
    for (const record of records) {
      if (Array.isArray(record)) push(record[0], record[1], record[2], record);
      else if (
        record &&
        typeof record === 'object' &&
        Array.isArray(field(record, this.childrenField))
      )
        tree(record, undefined);
      else
        push(
          field(record, this.sourceField),
          field(record, this.targetField),
          field(record, this.valueField),
          record,
        );
    }
    let links = out;
    if (this.collapsed.length) {
      const rep = (id: string): string => {
        const group = str(field(nodes.get(id) ?? {}, this.groupField));
        return group && this.collapsed.includes(group) ? `group:${group}` : id;
      };
      links = [];
      for (const l of out) {
        const source = rep(l.source);
        const target = rep(l.target);
        if (source !== target) links.push({ ...l, source, target });
      }
      for (const group of this.collapsed) {
        const key = `group:${group}`;
        if (links.some((l) => l.source === key || l.target === key))
          nodes.set(key, { id: key, name: group, group });
      }
      for (const id of [...nodes.keys()])
        if (id.indexOf('group:') !== 0 && rep(id) !== id) nodes.delete(id);
    }
    if (this.mergeParallel) {
      const merged = new Map<string, WarSankeyDiagramLink>();
      for (const l of links) {
        const key = `${l.source}\n${l.target}`;
        const have = merged.get(key);
        if (have) have.value += l.value;
        else merged.set(key, { ...l });
      }
      links = [...merged.values()];
    }
    const seen = new Map<string, number>();
    for (const l of links) {
      const base = `${l.source}>${l.target}`;
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      l.id = n ? `${base}#${n + 1}` : base;
    }
    return { links, issues, nodes };
  }

  private nameOf(key: string): string {
    return str(this.names.get(key)?.name) || key;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const parsed = this.parse(records);
    this.links = parsed.links;
    this.names = parsed.nodes;
    this.issueList = parsed.issues;
    const totals = new Map<string, { in: number; out: number }>();
    for (const key of this.names.keys()) totals.set(key, { in: 0, out: 0 });
    for (const l of this.links) {
      totals.get(l.source)!.out += l.value;
      totals.get(l.target)!.in += l.value;
    }
    const roots = this.links
      .filter((l) => !(totals.get(l.source)!.in > 0))
      .reduce((s, l) => s + l.value, 0);
    const groups: string[] = [];
    let order = [...this.names.keys()];
    if (this.sort === 'label') {
      const collator = new Intl.Collator(this.resolvedLocale, {
        numeric: true,
      });
      order.sort((a, b) => collator.compare(this.nameOf(a), this.nameOf(b)));
    } else if (this.sort !== 'none')
      order.sort(
        (a, b) =>
          (this.sort === 'asc' ? 1 : -1) *
          (Math.max(totals.get(a)!.in, totals.get(a)!.out) -
            Math.max(totals.get(b)!.in, totals.get(b)!.out)),
      );
    order = order.filter((k) => totals.get(k)!.in || totals.get(k)!.out);
    const marks = order.map((key, index): WarChartMark => {
      const node = this.names.get(key)!;
      const t = totals.get(key)!;
      const group = str(field(node, this.groupField));
      if (group && !groups.includes(group)) groups.push(group);
      const value = Math.max(t.in, t.out);
      const mark: WarChartMark = {
        key,
        label: this.nameOf(key),
        value,
        percent: roots ? (value / roots) * 100 : undefined,
        color: str(node.color),
        series: group || undefined,
        raw: node,
      };
      mark.color = this.colorFor(mark, group ? groups.indexOf(group) : index);
      return mark;
    });
    if (backLinks(order, this.links).size)
      parsed.issues.push({
        kind: 'cycle',
        message: 'The links contain a loop; closing links are drawn below',
      });
    const report = this.issueList.map((i) => i.message).join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.issues });
    this.reported = report;
    return marks;
  }

  private layoutOf(filtered = true): SankeyLayout | undefined {
    const hidden = new Set(
      filtered
        ? this.marks
            .filter(
              (m) =>
                this.hiddenKeys.includes(m.key) ||
                this.hiddenKeys.includes(this.legendKey(m)),
            )
            .map((m) => m.key)
        : [],
    );
    const links = this.links.filter(
      (l) =>
        !hidden.has(l.source) &&
        !hidden.has(l.target) &&
        l.value >= (filtered ? this.minValue : 0),
    );
    const keys = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    const order = this.marks.map((m) => m.key).filter((k) => keys.includes(k));
    if (!order.length) return undefined;
    const g = this.geometry;
    const padding = this.compact
      ? Math.min(4, this.nodePadding)
      : this.nodePadding;
    if (filtered) this.shown = links;
    return layoutSankey(order, links, {
      length: g.length,
      breadth: g.breadth,
      nodeWidth: this.compact ? Math.min(8, this.nodeWidth) : this.nodeWidth,
      nodePadding: padding,
      align: this.align,
      iterations: this.iterations,
      compare: undefined,
      positions: this.positions,
    });
  }

  protected override legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }

  private metricOf(key: string): WarSankeyDiagramMetric {
    let incoming = 0;
    let outgoing = 0;
    for (const l of this.links) {
      if (l.target === key) incoming += l.value;
      if (l.source === key) outgoing += l.value;
    }
    return {
      key,
      label: this.nameOf(key),
      incoming,
      outgoing,
      net: incoming - outgoing,
      conversion:
        incoming > 0 ? Math.min(100, (outgoing / incoming) * 100) : undefined,
      loss: Math.max(0, incoming - outgoing),
    };
  }

  protected override describe(mark: WarChartMark): string {
    const m = this.metricOf(mark.key);
    return `${mark.label}: ${this.formatValue(mark.value)}, in ${this.formatValue(m.incoming)}, out ${this.formatValue(m.outgoing)}${mark.percent === undefined ? '' : `, ${this.formatPercent(mark.percent)} of the total`}${this.delta(mark)}`;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  private compareTotals(): Map<string, number> {
    const data = this.compareData ?? [];
    if (this.compareCache?.data !== data) {
      const totals = new Map<string, number>();
      const flows = new Map<string, { in: number; out: number }>();
      for (const l of this.parse(data).links) {
        const s = flows.get(l.source) ?? { in: 0, out: 0 };
        const t = flows.get(l.target) ?? { in: 0, out: 0 };
        s.out += l.value;
        t.in += l.value;
        flows.set(l.source, s);
        flows.set(l.target, t);
      }
      for (const [k, v] of flows) totals.set(k, Math.max(v.in, v.out));
      this.compareCache = { data, totals };
    }
    return this.compareCache.totals;
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    return this.compareData ? this.compareTotals().get(mark.key) : undefined;
  }

  override getTableData(): WarChartTableData {
    const text = this.text;
    return {
      header: [text.item, 'In', 'Out', 'Net', text.share],
      rows: this.visible().map((m) => {
        const x = this.metricOf(m.key);
        return {
          key: m.key,
          datum: m.raw,
          category: m.label,
          values: [x.incoming, x.outgoing, x.net, m.percent ?? null],
        };
      }),
    };
  }

  // Analysis

  getMetrics(): WarSankeyDiagramMetric[] {
    return this.marks.map((m) => this.metricOf(m.key));
  }

  /** Links into a node (or all links) from the largest. */
  getTopContributors(key?: string, count = 5): WarSankeyDiagramLink[] {
    return this.links
      .filter((l) => !key || l.target === key)
      .sort((a, b) => b.value - a.value)
      .slice(0, count)
      .map((l) => ({ ...l }));
  }

  /** The node that keeps the smallest share of what comes in. */
  getBottleneck(): WarSankeyDiagramMetric | undefined {
    return this.getMetrics()
      .filter((m) => m.loss > 0 && m.incoming > 0 && m.outgoing > 0)
      .sort((a, b) => b.loss / b.incoming - a.loss / a.incoming)[0];
  }

  /** Links whose value is more than `spread` deviations from the mean. */
  getAnomalies(spread = 1.4): string[] {
    const values = this.links.map((l) => l.value);
    if (values.length < 4) return [];
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(
      values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length,
    );
    return this.links
      .filter((l) => sd > 0 && Math.abs(l.value - mean) > spread * sd)
      .map((l) => l.id);
  }

  /** How the nodes downstream of a link change if its value changes by `percent`. */
  sensitivity(
    linkId: string,
    percent: number,
  ): { key: string; label: string; change: number }[] {
    const link = this.links.find((l) => l.id === linkId);
    if (!link) return [];
    const changes = new Map<string, number>();
    const spread = (key: string, delta: number, seen: Set<string>) => {
      changes.set(key, (changes.get(key) ?? 0) + delta);
      if (seen.has(key)) return;
      seen.add(key);
      const outs = this.links.filter((l) => l.source === key);
      const total = outs.reduce((s, l) => s + l.value, 0);
      for (const o of outs)
        spread(o.target, total ? (delta * o.value) / total : 0, seen);
    };
    spread(link.target, link.value * (percent / 100), new Set([link.source]));
    return [...changes].map(([key, change]) => ({
      key,
      label: this.nameOf(key),
      change: Math.round(change * 100) / 100,
    }));
  }

  /** Number of different routes from one node to another. */
  countPaths(from: string, to: string): number {
    const memo = new Map<string, number>();
    const go = (key: string, trail: Set<string>): number => {
      if (key === to) return 1;
      if (memo.has(key)) return memo.get(key)!;
      let n = 0;
      for (const l of this.links)
        if (l.source === key && !trail.has(l.target))
          n += go(l.target, new Set([...trail, key]));
      memo.set(key, n);
      return n;
    };
    return go(from, new Set());
  }

  /** Totals of the node values per group. */
  getGroupTotals(): Record<string, number> {
    const totals: Record<string, number> = {};
    for (const m of this.marks)
      totals[m.series ?? 'none'] = (totals[m.series ?? 'none'] ?? 0) + m.value;
    return totals;
  }

  /** A few sentences about the biggest flow and the biggest loss. */
  getSummary(): string {
    const top = this.getTopContributors(undefined, 1)[0];
    const total = this.links
      .filter((l) => !this.links.some((o) => o.target === l.source))
      .reduce((s, l) => s + l.value, 0);
    const loss = this.getBottleneck();
    return [
      `${this.countText(this.marks.length)} and ${this.links.length} links carry ${this.formatValue(total)} in total.`,
      top
        ? `The largest flow is ${this.nameOf(top.source)} to ${this.nameOf(top.target)}, ${this.formatValue(top.value)}.`
        : '',
      loss
        ? `${loss.label} loses ${this.formatValue(loss.loss)} (${this.formatPercent((loss.loss / loss.incoming) * 100, 0)} of what enters it).`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Number of ribbon pairs that cross in the current layout. */
  getCrossings(): number {
    return this.layout ? countCrossings(this.layout) : 0;
  }

  /** Where every node and link was placed, in pixels. */
  getLayout(): {
    nodes: { key: string; layer: number; u: number; v: number; size: number }[];
    links: { id: string; width: number }[];
  } {
    return {
      nodes: (this.layout?.nodes ?? []).map(({ key, layer, u, v, size }) => ({
        key,
        layer,
        u: Math.round(u),
        v: Math.round(v),
        size: Math.round(size * 10) / 10,
      })),
      links: (this.layout?.links ?? []).map((l) => ({
        id: l.id,
        width: Math.round(l.width * 10) / 10,
      })),
    };
  }

  getUsage(): WarSankeyDiagramUsage {
    return { ...this.usage };
  }

  // Views and state

  /** Marks the nodes that match. */
  search(query: string): string[] {
    this.usage.searches++;
    const text = query.trim().toLowerCase();
    this.traceLinks = new Set();
    this.highlightKeys = text
      ? this.marks
          .filter((m) => m.label.toLowerCase().includes(text))
          .map((m) => m.key)
      : [];
    return this.highlightKeys;
  }

  /** Highlights everything that feeds into a node, everything it feeds, or both. */
  trace(key: string, direction: 'both' | 'up' | 'down' = 'both'): string[] {
    this.traceLinks = new Set();
    if (!key) {
      this.highlightKeys = [];
      return [];
    }
    const keys = new Set([key]);
    const walk = (from: string, dir: 'up' | 'down') => {
      for (const l of this.links) {
        const next =
          dir === 'down'
            ? l.source === from
              ? l.target
              : ''
            : l.target === from
              ? l.source
              : '';
        if (!next || this.traceLinks.has(`${dir}${l.id}`)) continue;
        this.traceLinks.add(`${dir}${l.id}`);
        this.traceLinks.add(l.id);
        keys.add(next);
        walk(next, dir);
      }
    };
    if (direction !== 'up') walk(key, 'down');
    if (direction !== 'down') walk(key, 'up');
    this.highlightKeys = [...keys];
    return this.highlightKeys;
  }

  selectLink(id: string, extend = false): void {
    const mine = this.selectedLinks.includes(id);
    this.selectedLinks = extend
      ? mine
        ? this.selectedLinks.filter((i) => i !== id)
        : [...this.selectedLinks, id]
      : mine && this.selectedLinks.length === 1
        ? []
        : [id];
  }

  /** Moves a node across the flow and keeps it there. */
  moveNode(key: string, offset: number): void {
    this.positions = { ...this.positions, [key]: offset };
    this.emit('layout-change', { key, offset });
  }

  /** Positions of hand-placed nodes, to save and restore. */
  saveLayout(): Record<string, number> {
    return { ...this.positions };
  }

  resetLayout(): void {
    this.positions = {};
  }

  /** Hidden nodes, selection, filter, zoom and placement as one short text. */
  toShareString(): string {
    return btoa(
      JSON.stringify({
        h: this.hiddenKeys,
        s: this.selected,
        m: this.minValue,
        z: this.zoom,
        p: this.positions,
      }),
    );
  }

  applyShareString(text: string): boolean {
    try {
      const v = JSON.parse(atob(text)) as {
        h: string[];
        s: string[];
        m: number;
        z: number;
        p: Record<string, number>;
      };
      this.hiddenKeys = v.h;
      this.selected = v.s;
      this.minValue = v.m;
      this.zoom = v.z;
      this.positions = v.p;
      return true;
    } catch {
      return false;
    }
  }

  // What-if

  setLinkValue(id: string, value: number): void {
    const records = this.links.map((l) => ({
      source: l.source,
      target: l.target,
      value: l.id === id ? value : l.value,
    }));
    this.usage.edits++;
    this.data = records;
  }

  startScenario(): void {
    this.baseline = this.data;
    this.compareData = this.data;
  }

  get inScenario(): boolean {
    return this.baseline !== undefined;
  }

  commit(): void {
    this.baseline = undefined;
    this.compareData = undefined;
  }

  discard(): void {
    if (this.baseline) this.data = this.baseline;
    this.commit();
  }

  /** Opens a collapsed group so its members and inner flows are drawn. */
  expand(group: string): void {
    if (!this.collapsed.includes(group)) return;
    this.collapsed = this.collapsed.filter((g) => g !== group);
    this.emit('expand', { group });
  }

  /** Closes a group into one node. */
  collapse(group: string): void {
    if (this.collapsed.includes(group)) return;
    this.collapsed = [...this.collapsed, group];
    this.emit('collapse', { group });
  }

  /** Selects every node whose box touches the given pixel range (needs `brush`). Returns the keys. */
  selectRange(from: [number, number], to: [number, number]): string[] {
    if (!this.brush || !this.layout) return [];
    const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])];
    const [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])];
    const horizontal = this.orientation !== 'vertical';
    const keys = this.layout.nodes
      .filter((n) => {
        const [ax, ay] = horizontal ? [n.u, n.v] : [n.v, n.u];
        const [w, h] = horizontal ? [this.nodeWidth, n.size] : [n.size, this.nodeWidth];
        return ax <= x1 && ax + w >= x0 && ay <= y1 && ay + h >= y0;
      })
      .map((n) => n.key);
    this.setSelection(keys);
    this.emit('brush', { keys });
    return keys;
  }

  protected override activate(mark: WarChartMark, extend = false): void {
    if (this.expandable && mark.key.startsWith('group:')) {
      this.expand(mark.key.slice(6));
      return;
    }
    this.usage.selections++;
    super.activate(mark, extend);
    if (this.traceOnSelect) this.trace(mark.key);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.geometryFor();
    this.layout = this.layoutOf();
  }

  // Drawing

  private geometryFor(): void {
    const box = this.plotBox();
    const vertical = this.orientation === 'vertical';
    const side = 12;
    this.geometry = vertical
      ? {
          left: 16,
          top: 16,
          length: Math.max(60, box.height - 70),
          breadth: Math.max(60, box.width - 32),
        }
      : {
          left: 12,
          top: 12,
          length: Math.max(60, box.width - 12 - side),
          breadth: Math.max(60, box.height - 24 - (this.cycleSpace() ? 30 : 0)),
        };
  }

  private cycleSpace(): boolean {
    return this.issueList.some((i) => i.kind === 'cycle');
  }

  private onPan(event: PointerEvent): void {
    if (event.button !== 0) return;
    const start: [number, number] = [event.clientX, event.clientY];
    const from = this.pan;
    const move = (e: PointerEvent) =>
      (this.pan = [
        from[0] + e.clientX - start[0],
        from[1] + e.clientY - start[1],
      ]);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  }

  private onDrag(event: PointerEvent, key: string, from: number): void {
    if (!this.draggable || event.button !== 0) return;
    event.stopPropagation();
    const vertical = this.orientation === 'vertical';
    const start = vertical ? event.clientX : event.clientY;
    const move = (e: PointerEvent) =>
      this.moveNode(
        key,
        from + ((vertical ? e.clientX : e.clientY) - start) / this.zoom,
      );
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const layout = this.layout;
    if (!layout) return [];
    const g = this.geometry;
    const vertical = this.orientation === 'vertical';
    const rtl = this.direction === 'rtl' && !vertical;
    const total = vertical ? g.breadth : g.length;
    const px = (u: number, v: number): [number, number] => {
      const x = vertical ? g.left + v : g.left + u;
      return [
        rtl ? g.left * 2 + total - x : x,
        vertical ? g.top + u : g.top + v,
      ];
    };
    const nodeW = this.compact ? Math.min(8, this.nodeWidth) : this.nodeWidth;
    const at = new Map(layout.nodes.map((n) => [n.key, n]));
    const color = new Map(marks.map((m, i) => [m.key, { mark: m, index: i }]));
    const lit = this.highlightKeys;
    const anomalies = this.anomalies
      ? new Set(this.getAnomalies())
      : new Set<string>();
    const uid = this.uid;
    const links = layout.links.map((l, i) => {
      const s = at.get(l.source)!;
      const t = at.get(l.target)!;
      const [x0, y0] = px(s.u + nodeW, l.v0);
      const [x1, y1] = px(t.u, l.v1);
      let d: string;
      if (l.back) {
        const low = vertical ? 0 : g.top + g.breadth + 22 + (i % 3) * 5;
        d = vertical
          ? `M${x0} ${y0}C${x0 + 60} ${y0} ${x1 + 60} ${y1} ${x1} ${y1}`
          : `M${x0} ${y0}C${x0 + 60} ${y0} ${x0 + 60} ${low} ${(x0 + x1) / 2} ${low}S${x1 - 60} ${y1} ${x1} ${y1}`;
      } else if (vertical) {
        d = `M${x0} ${y0}C${x0} ${y0 + (y1 - y0) * this.curvature} ${x1} ${y0 + (y1 - y0) * (1 - this.curvature)} ${x1} ${y1}`;
      } else {
        const m = x0 + (x1 - x0) * this.curvature;
        const n = x0 + (x1 - x0) * (1 - this.curvature);
        d = `M${x0} ${y0}C${m} ${y0} ${n} ${y1} ${x1} ${y1}`;
      }
      const src = color.get(l.source)?.mark.color ?? seriesColor(0);
      const tgt = color.get(l.target)?.mark.color ?? seriesColor(0);
      const gradient = this.linkColor === 'gradient';
      const stroke = gradient
        ? `url(#${uid}-g${i})`
        : this.linkColor === 'target'
          ? tgt
          : this.linkColor === 'neutral'
            ? 'var(--war-color-on-surface)'
            : src;
      const faded = lit.length
        ? this.traceLinks.size
          ? !this.traceLinks.has(l.id)
          : !(lit.includes(l.source) && lit.includes(l.target))
        : false;
      const picked = this.selectedLinks.includes(l.id);
      const label =
        this.nameOf(l.source) +
        ' to ' +
        this.nameOf(l.target) +
        ': ' +
        this.formatValue(l.value);
      const [mx, my] = vertical
        ? [(x0 + x1) / 2, (y0 + y1) / 2]
        : [(x0 + x1) / 2, l.back ? g.top + g.breadth + 22 : (y0 + y1) / 2];
      return svg`
        ${gradient ? svg`<defs><linearGradient id="${uid}-g${i}" gradientUnits="userSpaceOnUse" x1=${x0} y1=${vertical ? y0 : 0} x2=${x1} y2=${vertical ? y1 : 0}><stop offset="0" stop-color=${src}></stop><stop offset="1" stop-color=${tgt}></stop></linearGradient></defs>` : ''}
        <path part="link" class="link ${l.back ? 'back' : ''} ${this.flow ? 'flow' : ''}" data-link=${l.id} data-testid="link" role="img" tabindex="-1" aria-label=${label}
          d=${d} style="fill:none;stroke:${stroke};stroke-width:${l.back ? Math.min(10, Math.max(2, l.width)) : Math.max(1, l.width)};stroke-opacity:${faded ? 0.07 : picked ? 0.85 : this.linkOpacity};${this.flow ? 'stroke-dasharray:8 6;animation:war-sankey-flow 1.2s linear infinite;' : ''}${anomalies.has(l.id) ? 'filter:drop-shadow(0 0 3px var(--war-color-danger));' : ''}cursor:pointer"
          @click=${(e: MouseEvent) => {
            e.stopPropagation();
            this.usage.linkClicks++;
            if (
              this.emit(
                'link-click',
                {
                  id: l.id,
                  source: l.source,
                  target: l.target,
                  value: l.value,
                },
                { cancelable: true },
              )
            )
              this.selectLink(l.id, e.shiftKey);
          }}><title>${label}</title></path>
        ${anomalies.has(l.id) ? svg`<text aria-hidden="true" x=${mx} y=${my - 4} text-anchor="middle" style="font-size:9px;fill:var(--war-color-danger)">unusual</text>` : ''}
        ${
          this.linkValues && (l.width > 6 || this.compact === false)
            ? svg`<text part="link-label" aria-hidden="true" x=${mx} y=${my} text-anchor="middle" dominant-baseline="central"
                style="font-size:${this.fontSize - 1}px;fill:var(--war-color-on-surface);paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px">${this.percent === 'total' ? this.formatPercent((l.value / this.totalFlow()) * 100, 0) : this.formatValue(l.value)}</text>`
            : ''
        }`;
    });
    const metrics = new Map(this.getMetrics().map((m) => [m.key, m]));
    const out = marks.flatMap((mark, i) => {
      const n = at.get(mark.key);
      if (!n) return [];
      const [x, y] = px(n.u, n.v);
      const w = nodeW;
      const rectW = vertical ? Math.max(1, n.size) : w;
      const rectH = vertical ? w : Math.max(1, n.size);
      const rx = rtl ? x - w : x;
      const last = n.layer === layout.layers - 1;
      const toStart = rtl ? !last : last && layout.layers > 1;
      const m = metrics.get(mark.key)!;
      const extra = [
        this.nodeValues ? this.formatValue(mark.value) : '',
        this.percent === 'node' && mark.percent !== undefined
          ? this.formatPercent(mark.percent, 0)
          : '',
        this.netFlow && m.net
          ? `${m.net > 0 ? '+' : '−'}${this.formatValue(Math.abs(m.net))}`
          : '',
        this.rates && m.conversion !== undefined && m.outgoing
          ? `${this.formatPercent(m.conversion, 0)} continue`
          : '',
      ].filter(Boolean);
      const name = this.names.get(mark.key);
      const target = toNumber(name?.target);
      const metTarget = target !== null ? mark.value >= target : undefined;
      const lines = [
        clip(mark.label, this.wrapLabels ? 14 : 22),
        ...(this.wrapLabels && mark.label.length > 14
          ? [clip(mark.label.slice(13).trim(), 14)]
          : []),
        ...extra,
      ];
      const lh = this.fontSize + 2;
      const cy =
        (vertical ? 0 : y + n.size / 2) - ((lines.length - 1) * lh) / 2;
      const text =
        this.labels === 'none'
          ? ''
          : vertical
            ? lines.map(
                (l, k) =>
                  svg`<text part="node-label" aria-hidden="true" x=${x + n.size / 2} y=${y + w + 12 + k * lh} text-anchor="middle" style="font-size:${this.fontSize}px;fill:var(--war-color-on-surface)">${l}</text>`,
              )
            : lines.map(
                (l, k) =>
                  svg`<text part="node-label" aria-hidden="true" x=${this.labels === 'inside' ? rx + w / 2 : toStart ? rx - 6 : rx + w + 6} y=${cy + k * lh} dominant-baseline="central"
                    text-anchor=${this.labels === 'inside' ? 'middle' : toStart ? 'end' : 'start'}
                    style="font-size:${this.fontSize - (k ? 1 : 0)}px;font-weight:${k ? 400 : 600};fill:var(--war-color-on-surface);${this.labels === 'inside' ? 'paint-order:stroke;stroke:var(--war-color-surface);stroke-width:3px;' : ''}${k ? 'opacity:.75' : ''}">${l}</text>`,
              );
      const note = this.annotations?.find((a) => a.key === mark.key);
      return [
        this.mark(
          mark,
          i,
          svg`<rect class="shape" x=${rx} y=${y} width=${rectW} height=${rectH} rx="2"
              style="fill:${this.fill(mark, i)};${this.borders ? 'stroke:var(--war-color-on-surface);stroke-width:1.5px;' : ''}${metTarget === false ? 'stroke:var(--war-color-danger);stroke-width:2px;' : metTarget ? 'stroke:var(--war-color-success);stroke-width:2px;' : ''}${this.draggable ? 'cursor:ns-resize;' : ''}"
              @pointerdown=${(e: PointerEvent) => this.onDrag(e, mark.key, n.v)}></rect>
            ${text}
            ${note && !vertical ? svg`<text part="annotation" x=${toStart ? rx - 6 : rx + w + 6} y=${y + n.size + 10} text-anchor=${toStart ? 'end' : 'start'} style="font-size:${this.fontSize - 1}px;font-style:italic;fill:var(--war-color-on-surface)">${note.text}</text>` : ''}
            ${target !== null ? svg`<text aria-hidden="true" x=${rx + w / 2} y=${y - 3} text-anchor="middle" style="font-size:9px;fill:var(--war-color-on-surface)">target ${this.formatValue(target)}</text>` : ''}`,
        ),
      ];
    });
    const [tx, ty] = this.pan;
    return [
      svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:grab" @pointerdown=${(e: PointerEvent) => this.onPan(e)}></rect>`,
      svg`<g style="transform:translate(${tx}px,${ty}px) scale(${this.zoom});transform-origin:0 0">${links}${out}</g>`,
    ];
  }

  private totalFlow(): number {
    return (
      this.shown
        .filter((l) => !this.shown.some((o) => o.target === l.source))
        .reduce((s, l) => s + l.value, 0) || 1
    );
  }
}

defineWarElement('sankey-diagram', WarSankeyDiagram);

declare global {
  interface HTMLElementTagNameMap {
    'war-sankey-diagram': WarSankeyDiagram;
  }
}
