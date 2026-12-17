import { field, seriesColor, toNumber } from './chart-element.js';
import type { WarChartMark, WarChartTableData } from './chart-types.js';
import { buildTree, flatten, groupSmall, nestRecords, type WarHierarchyNode } from './hierarchy.js';
import type { HierarchyElementHost } from './hierarchy-element-host.js';
import type { WarHierarchyElement } from './hierarchy-element.js';

/** Executes zoomBy for WarHierarchyElement. */
export function zoomBy(host: HierarchyElementHost, factor: number): void {
  host.zoom = Math.min(8, Math.max(1, host.zoom * factor));
  if (host.zoom === 1) host.panX = host.panY = 0;
}

/** Executes fields for WarHierarchyElement. */
export function fields(host: HierarchyElementHost) {
  return {
    id: host.idField,
    parent: host.parentField,
    label: host.labelField,
    value: host.valueField,
    children: host.childrenField,
    groupBy: host.groupBy,
    branchValue: host.branchValue,
  };
}

/** Executes keeps for WarHierarchyElement. */
export function keeps(host: HierarchyElementHost, node: WarHierarchyNode): boolean {
  if (node.value < host.minValue) return false;
  return (
    !host.categories || host.categories.includes(host.categoryOf(node) ?? '')
  );
}

/** Executes categoryOf for WarHierarchyElement. */
export function categoryOf(host: HierarchyElementHost, node: WarHierarchyNode): string | undefined {
  return field(node.raw, host.categoryField) as string | undefined;
}

/** Executes filtered for WarHierarchyElement. */
export function filtered(host: HierarchyElementHost, list: WarHierarchyNode[]): WarHierarchyNode[] {
  return list.flatMap((n) => {
    if (!n.children.length) return host.keeps(n) ? [n] : [];
    const children = host.filtered(n.children);
    return children.length
      ? [{ ...n, children, value: children.reduce((s, c) => s + c.value, 0) }]
      : [];
  });
}

/** Executes ordered for WarHierarchyElement. */
export function ordered(host: HierarchyElementHost, list: WarHierarchyNode[]): WarHierarchyNode[] {
  const next = list.map((n) => ({
    ...n,
    children: host.ordered(n.children),
  }));
  if (host.sort === 'none') return next;
  const collator = new Intl.Collator(host.resolvedLocale, { numeric: true });
  return next.sort((a, b) =>
    host.sort === 'label'
      ? collator.compare(a.label, b.label)
      : (host.sort === 'asc' ? 1 : -1) * (a.value - b.value),
  );
}

/** Prunes hierarchy branches beyond maxDepth or inside collapsedKeys. */
function limitHierarchyDepth(host: HierarchyElementHost, own: WarHierarchyNode[], base: number): WarHierarchyNode[] {
  return own.map((n) => ({
    ...n,
    children:
      (host.maxDepth && n.depth - base >= host.maxDepth) || host.collapsedKeys.includes(n.key)
        ? []
        : limitHierarchyDepth(host, n.children, base),
  }));
}

/** Converts one hierarchy node into a colored WarChartMark. */
function createHierarchyMark(host: HierarchyElementHost, node: WarHierarchyNode, total: number, branches: string[], categories: string[], low: number, high: number): WarChartMark {
  const mark: WarChartMark = {
    key: node.key,
    label: node.label,
    value: node.value,
    percent: (node.value / total) * 100,
    color: String((field(node.raw, host.colorField) as string) ?? ''),
    raw: node.raw,
  };
  const at = branches.indexOf(node.branch);
  let color = seriesColor(at < 0 ? branches.length : at);
  if (host.colorMode === 'level') color = seriesColor(node.depth - 1);
  else if (host.colorMode === 'category') color = seriesColor(categories.indexOf(host.categoryOf(node) ?? ''));
  else if (host.colorMode === 'scale' || host.colorMode === 'change') color = host.ramp(host.measureOf(node), low, high);
  else if (node.depth > 1) color = `color-mix(in srgb, ${color} ${Math.max(45, 100 - (node.depth - 1) * 22)}%, var(--war-color-surface))`;
  const threshold = [...(host.thresholds ?? [])].sort((a, b) => b.from - a.from).find((t) => host.measureOf(node) >= t.from);
  const own = Array.isArray(host.colors) ? host.colors[(at < 0 ? 0 : at) % host.colors.length] : host.colors?.[node.key];
  mark.color = threshold?.color ?? (own || mark.color || color);
  return mark;
}

/** Executes buildMarks for WarHierarchyElement. */
export function buildMarks(host: HierarchyElementHost, records: unknown[]): WarChartMark[] {
  host.warnings = [];
  const f = host.fields();
  host.tree = buildTree(
    nestRecords(records, f, host.warnings),
    f,
    host.edits,
    host.warnings,
  );
  host.earlier = new Map(
    host.compareData
      ? flatten(
          buildTree(nestRecords(host.compareData, f, []), f, new Map(), []),
        ).map((n) => [n.key, n.value])
      : [],
  );
  let list =
    host.minValue || host.categories ? host.filtered(host.tree) : host.tree;
  if (host.otherBelow)
    list = groupSmall(list, host.otherBelow, host.text.other);
  list = host.ordered(list);
  host.nodes = new Map(flatten(list).map((n) => [n.key, n]));
  const root = host.nodes.get(host.rootKey);
  host.shown = limitHierarchyDepth(host, root ? [root] : list, root?.depth ?? 0);
  const total = host.shown.reduce((s, n) => s + n.value, 0) || 1;
  const branches = host.tree.map((n) => n.key);
  const drawn = flatten(host.shown);
  const measures = drawn
    .filter((n) => !n.children.length)
    .map((n) => host.measureOf(n));
  const low = Math.min(...measures);
  const high = Math.max(...measures);
  const categories = [
    ...new Set(
      [...host.nodes.values()].flatMap((n) => host.categoryOf(n) ?? []),
    ),
  ];
  const marks = drawn.map((node) => createHierarchyMark(host, node, total, branches, categories, low, high));
  const report = host.warnings.join('\n');
  if (report && report !== host.reported)
    host.emit('data-warning', { warnings: host.getWarnings() });
  host.reported = report;
  return marks;
}

/** Executes measureOf for WarHierarchyElement. */
export function measureOf(host: HierarchyElementHost, node: WarHierarchyNode): number {
  if (host.colorMode === 'change') {
    const was = host.earlier.get(node.key);
    return was ? ((node.value - was) / was) * 100 : 0;
  }
  if (!host.measureField) return node.value;
  const own = toNumber(field(node.raw, host.measureField));
  if (own !== null) return own;
  const total = node.children.reduce((s, c) => s + c.value, 0) || 1;
  return node.children.reduce(
    (s, c) => s + host.measureOf(c) * (c.value / total),
    0,
  );
}

/** Executes ramp for WarHierarchyElement. */
export function ramp(host: HierarchyElementHost, value: number, low: number, high: number): string {
  const diverging =
    host.colorMode === 'change' || host.midpoint !== undefined;
  const colors =
    host.scaleColors ??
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
  const middle = host.midpoint ?? 0;
  const reach = Math.max(high - middle, middle - low) || 1;
  return value < middle
    ? mix(colors[1]!, colors[0]!, (middle - value) / reach)
    : mix(colors[1]!, colors[2]!, (value - middle) / reach);
}

/** Executes legendKey for WarHierarchyElement. */
export function legendKey(host: HierarchyElementHost, mark: WarChartMark): string {
  return host.nodes.get(mark.key)?.branch ?? mark.key;
}

/** Executes legendEntries for WarHierarchyElement. */
export function legendEntries(host: HierarchyElementHost) {
  return host.tree.map((n, index) => ({
    index,
    label: n.label,
    color: seriesColor(index),
    hidden: host.hiddenKeys.includes(n.key),
    active: host.active === n.key,
    value: host.legendValues ? host.formatValue(n.value) : undefined,
  }));
}

/** Executes compareValue for WarHierarchyElement. */
export function compareValue(host: HierarchyElementHost, mark: WarChartMark): number | undefined {
  return host.earlier.get(mark.key);
}

/** Executes pathOf for WarHierarchyElement. */
export function pathOf(host: HierarchyElementHost, key: string): string[] {
  const path: string[] = [];
  for (let n = host.nodes.get(key); n; n = host.nodes.get(n.parent))
    path.unshift(n.label);
  return path;
}

/** Executes parentShare for WarHierarchyElement. */
export function parentShare(host: HierarchyElementHost, key: string): number {
  const node = host.nodes.get(key);
  if (!node) return 0;
  const parent =
    host.nodes.get(node.parent)?.value ??
    host.tree.reduce((s, n) => s + n.value, 0);
  return (node.value / (parent || 1)) * 100;
}

/** Executes describe for WarHierarchyElement. */
export function describe(host: HierarchyElementHost, mark: WarChartMark): string {
  const node = host.nodes.get(mark.key);
  const target = toNumber(field(mark.raw, host.targetField));
  const note = host.notes?.find((n) => n.key === mark.key);
  return [
    `${host.pathOf(mark.key).join(' › ')}: ${host.formatValue(mark.value)}`,
    `${host.formatPercent(host.parentShare(mark.key))} of parent`,
    `${host.formatPercent(mark.percent ?? 0)} of total`,
    node?.children.length ? host.countText(node.children.length) : '',
    target === null
      ? ''
      : `target ${host.formatValue(target)} ${mark.value >= target ? 'met' : 'missed'}`,
    host.isAnomaly(mark.key) ? 'unusual value' : '',
    note?.text ?? '',
    host.delta(mark).replace(/^, /, ''),
  ]
    .filter(Boolean)
    .join(', ');
}

/** Executes tooltipContent for WarHierarchyElement. */
export function tooltipContent(host: HierarchyElementHost, mark: WarChartMark): unknown {
  return host.tooltipFormat ? host.tooltipFormat(mark) : host.describe(mark);
}

/** Executes getTableData for WarHierarchyElement. */
export function getTableData(host: HierarchyElementHost): WarChartTableData {
  const compare = !!host.compareData;
  const round = (v: number) => Math.round(v * 100) / 100;
  return {
    header: [
      host.text.item,
      host.text.value,
      '% of parent',
      host.text.share,
      ...(compare ? [host.text.previous] : []),
    ],
    rows: host.visible().map((m) => ({
      key: m.key,
      datum: m.raw,
      category: host.pathOf(m.key).join(' › '),
      values: [
        m.value,
        round(host.parentShare(m.key)),
        round(m.percent ?? 0),
        ...(compare ? [host.compareValue(m) ?? null] : []),
      ],
    })),
  };
}

/** Executes getWarnings for WarHierarchyElement. */
export function getWarnings(host: HierarchyElementHost): string[] {
  return [...host.warnings];
}
