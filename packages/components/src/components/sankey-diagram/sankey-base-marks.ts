import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { str } from './sankey-text.js';
import { field } from '../chart-kit/chart-element.js';
import { backLinks, type SankeyLayout, layoutSankey } from './sankey-layout.js';
import type { WarSankeyDiagramMetric } from './sankey-types.js';
import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseModel } from './sankey-base-model.js';

/** Marks, layout, tooltip and table data of the sankey diagram. */
export abstract class SankeyBaseMarks extends SankeyBaseModel {
  protected override buildMarks(records: unknown[]): WarChartMark[] {
    const host = getSankeyHost(this);
    const parsed = host.parse(records);
    host.links = parsed.links;
    host.names = parsed.nodes;
    host.issueList = parsed.issues;
    const totals = this.computeTotals();
    const roots = host.links
      .filter((l) => !(totals.get(l.source)!.in > 0))
      .reduce((s, l) => s + l.value, 0);
    const groups: string[] = [];
    const order = this.sortNodeKeys(totals);
    const marks = order.map((key, index): WarChartMark => {
      const node = host.names.get(key)!;
      const t = totals.get(key)!;
      const group = str(field(node, host.groupField));
      if (group && !groups.includes(group)) groups.push(group);
      const value = Math.max(t.in, t.out);
      const mark: WarChartMark = {
        key,
        label: host.nameOf(key),
        value,
        percent: roots ? (value / roots) * 100 : undefined,
        color: str(node.color),
        series: group || undefined,
        raw: node,
      };
      mark.color = this.colorFor(mark, group ? groups.indexOf(group) : index);
      return mark;
    });
    if (backLinks(order, host.links).size)
      parsed.issues.push({
        kind: 'cycle',
        message: 'The links contain a loop; closing links are drawn below',
      });
    const report = host.issueList.map((i) => i.message).join('\n');
    if (report && report !== host.reported)
      this.emit('data-warning', { warnings: this.issues });
    host.reported = report;
    return marks;
  }

  /** Adds up the flow into and out of every node. */
  private computeTotals(): Map<string, { in: number; out: number }> {
    const host = getSankeyHost(this);
    const totals = new Map<string, { in: number; out: number }>();
    for (const key of host.names.keys()) totals.set(key, { in: 0, out: 0 });
    for (const l of host.links) {
      totals.get(l.source)!.out += l.value;
      totals.get(l.target)!.in += l.value;
    }
    return totals;
  }

  /** Orders the node keys by `sort` and drops nodes without flow. */
  private sortNodeKeys(
    totals: Map<string, { in: number; out: number }>,
  ): string[] {
    const host = getSankeyHost(this);
    let order = [...host.names.keys()];
    if (this.sort === 'label') {
      const collator = new Intl.Collator(this.resolvedLocale, {
        numeric: true,
      });
      order.sort((a, b) => collator.compare(host.nameOf(a), host.nameOf(b)));
    } else if (this.sort !== 'none')
      order.sort(
        (a, b) =>
          (this.sort === 'asc' ? 1 : -1) *
          (Math.max(totals.get(a)!.in, totals.get(a)!.out) -
            Math.max(totals.get(b)!.in, totals.get(b)!.out)),
      );
    order = order.filter((k) => totals.get(k)!.in || totals.get(k)!.out);
    return order;
  }

  private layoutOf(filtered = true): SankeyLayout | undefined {
    const host = getSankeyHost(this);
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
    const links = host.links.filter(
      (l) =>
        !hidden.has(l.source) &&
        !hidden.has(l.target) &&
        l.value >= (filtered ? host.minValue : 0),
    );
    const keys = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    const order = this.marks.map((m) => m.key).filter((k) => keys.includes(k));
    if (!order.length) return undefined;
    const g = host.geometry;
    const padding = host.compact
      ? Math.min(4, host.nodePadding)
      : host.nodePadding;
    if (filtered) host.shown = links;
    return layoutSankey(order, links, {
      length: g.length,
      breadth: g.breadth,
      nodeWidth: host.compact ? Math.min(8, host.nodeWidth) : host.nodeWidth,
      nodePadding: padding,
      align: host.align,
      iterations: host.iterations,
      compare: undefined,
      positions: host.positions,
    });
  }


  protected override legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }


  private metricOf(key: string): WarSankeyDiagramMetric {
    const host = getSankeyHost(this);
    let incoming = 0;
    let outgoing = 0;
    for (const l of host.links) {
      if (l.target === key) incoming += l.value;
      if (l.source === key) outgoing += l.value;
    }
    return {
      key,
      label: host.nameOf(key),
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
    const host = getSankeyHost(this);
    const data = this.compareData ?? [];
    if (host.compareCache?.data !== data) {
      const totals = new Map<string, number>();
      const flows = new Map<string, { in: number; out: number }>();
      for (const l of host.parse(data).links) {
        const s = flows.get(l.source) ?? { in: 0, out: 0 };
        const t = flows.get(l.target) ?? { in: 0, out: 0 };
        s.out += l.value;
        t.in += l.value;
        flows.set(l.source, s);
        flows.set(l.target, t);
      }
      for (const [k, v] of flows) totals.set(k, Math.max(v.in, v.out));
      host.compareCache = { data, totals };
    }
    return host.compareCache.totals;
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
}
