import { svg, type SVGTemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { field, toNumber, type ChartBox } from './chart-element.js';
import type { WarChartMark } from './chart-types.js';
import { flatten, type WarHierarchyNode } from './hierarchy.js';
import type { WarHierarchyView } from './hierarchy-element-types.js';
import type { HierarchyElementHost } from './hierarchy-element-host.js';
import type { WarHierarchyElement } from './hierarchy-element.js';

/** Executes getNode for WarHierarchyElement. */
export function getNode(host: HierarchyElementHost, key: string): WarHierarchyNode | undefined {
  const node = host.nodes.get(key);
  return node && { ...node, children: [...node.children] };
}

/** Executes find for WarHierarchyElement. */
export function find(host: HierarchyElementHost, text: string): string[] {
  const wanted = text.toLocaleLowerCase(host.resolvedLocale);
  return wanted
    ? [...host.nodes.values()]
        .filter((n) =>
          n.label.toLocaleLowerCase(host.resolvedLocale).includes(wanted),
        )
        .map((n) => n.key)
    : [];
}

/** Executes setValue for WarHierarchyElement. */
export function setValue(host: HierarchyElementHost, key: string, value: number): void {
  host.edits = new Map(host.edits).set(key, value);
}

/** Executes resetValues for WarHierarchyElement. */
export function resetValues(host: HierarchyElementHost): void {
  host.edits = new Map();
}

/** Executes top for WarHierarchyElement. */
export function top(host: HierarchyElementHost, count = 5): { key: string; label: string; value: number }[] {
  return flatten(host.shown)
    .filter((n) => !n.children.length)
    .sort((a, b) => b.value - a.value)
    .slice(0, count)
    .map(({ key, label, value }) => ({ key, label, value }));
}

/** Executes concentration for WarHierarchyElement. */
export function concentration(host: HierarchyElementHost): { leaves: number; for80: number; topShare: number } {
  const values = host.top(Infinity).map((n) => n.value);
  const total = values.reduce((a, b) => a + b, 0) || 1;
  let sum = 0;
  const for80 = values.findIndex((v) => (sum += v) >= total * 0.8) + 1;
  return {
    leaves: values.length,
    for80,
    topShare: ((values[0] ?? 0) / total) * 100,
  };
}

/** Executes isAnomaly for WarHierarchyElement. */
export function isAnomaly(host: HierarchyElementHost, key: string): boolean {
  const node = host.nodes.get(key);
  if (!host.anomaly || !node || node.children.length) return false;
  const peers = (host.nodes.get(node.parent)?.children ?? host.tree).filter(
    (n) => n.key !== key,
  );
  if (peers.length < 2) return false;
  const mean = peers.reduce((s, n) => s + n.value, 0) / peers.length;
  const spread = Math.sqrt(
    peers.reduce((s, n) => s + (n.value - mean) ** 2, 0) / peers.length,
  );
  return Math.abs(node.value - mean) > host.anomaly * (spread || 1);
}

/** Executes getInsights for WarHierarchyElement. */
export function getInsights(host: HierarchyElementHost): string[] {
  const [first] = host.top(1);
  if (!first) return [];
  const total = host.shown.reduce((s, n) => s + n.value, 0) || 1;
  const c = host.concentration();
  const branch = [...host.shown].sort((a, b) => b.value - a.value)[0]!;
  return [
    `Total ${host.formatValue(total)} across ${c.leaves} leaves.`,
    `${branch.label} is the largest branch with ${host.formatPercent((branch.value / total) * 100)}.`,
    `${first.label} is the largest leaf with ${host.formatPercent(c.topShare)}.`,
    `${c.for80} leaves make up 80% of the total.`,
  ];
}

/** Executes zoomTo for WarHierarchyElement. */
export function zoomTo(host: HierarchyElementHost, key: string): void {
  host.rootKey = key;
  host.zoom = 1;
  host.panX = host.panY = 0;
  host.emit('drill', { path: host.pathOf(key) });
  if (key) host.focusItem(key);
}

/** Executes drillDown for WarHierarchyElement. */
export function drillDown(host: HierarchyElementHost, key: string): boolean {
  if (key === host.rootKey || !host.nodes.get(key)?.children.length)
    return false;
  host.zoomTo(key);
  return true;
}

/** Executes drillUp for WarHierarchyElement. */
export function drillUp(host: HierarchyElementHost): void {
  if (host.rootKey) host.zoomTo(host.nodes.get(host.rootKey)?.parent ?? '');
}

/** Executes activate for WarHierarchyElement. */
export function activate(host: HierarchyElementHost, mark: WarChartMark, extend = false): void {
  if (!host.emit('item-click', host.detail(mark), { cancelable: true }))
    return;
  if (host.zoomOnClick && host.drillDown(mark.key)) return;
  if (host.zoomOnClick && mark.key === host.rootKey) return host.drillUp();
  host.select(mark.key, extend);
}

/** Executes toggleCollapse for WarHierarchyElement. */
export function toggleCollapse(host: HierarchyElementHost, key: string): void {
  host.collapsedKeys = host.collapsedKeys.includes(key)
    ? host.collapsedKeys.filter((k) => k !== key)
    : [...host.collapsedKeys, key];
}

/** Executes toQuery for WarHierarchyElement. */
export function toQuery(host: HierarchyElementHost): string {
  return `view=${encodeURIComponent(JSON.stringify(host.getState()))}`;
}

/** Executes fromQuery for WarHierarchyElement. */
export function fromQuery(host: HierarchyElementHost, query: string): void {
  const text = new URLSearchParams(query).get('view');
  if (text) host.setState(JSON.parse(text) as Partial<WarHierarchyView>);
}

/** Executes walk for WarHierarchyElement. */
export function walk(host: HierarchyElementHost, event: KeyboardEvent): void {
  const key = (event.target as SVGElement).closest<SVGElement>('.mark')
    ?.dataset['key'];
  const node = key === undefined ? undefined : host.nodes.get(key);
  if (!node) return;
  if (event.key === '+' || event.key === '-') {
    if (host.nodes.get(node.key)?.children.length)
      host.toggleCollapse(node.key);
  } else {
    const siblings = host.nodes.get(node.parent)?.children ?? host.shown;
    const at = siblings.findIndex((n) => n.key === node.key);
    const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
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
    if (next && host.visible().some((m) => m.key === next))
      host.focusItem(next);
  }
  event.preventDefault();
  event.stopPropagation();
}

/** Executes visibleTree for WarHierarchyElement. */
export function visibleTree(host: HierarchyElementHost, marks: WarChartMark[]): WarHierarchyNode[] {
  const keys = new Set(marks.map((m) => m.key));
  const keep = (list: WarHierarchyNode[]): WarHierarchyNode[] =>
    list
      .filter((n) => keys.has(n.key))
      .map((n) => ({
        ...n,
        value: host.shownValueOf(n),
        children: keep(n.children),
      }));
  return keep(host.shown);
}

/** Executes shownValueOf for WarHierarchyElement. */
export function shownValueOf(host: HierarchyElementHost, node: WarHierarchyNode): number {
  return host.shownValue({
    key: node.key,
    value: node.value,
  } as WarChartMark);
}

/** Executes labelOf for WarHierarchyElement. */
export function labelOf(host: HierarchyElementHost, mark: WarChartMark): string {
  if (host.labels === 'none') return '';
  const value = host.formatValue(mark.value);
  const percent = host.formatPercent(mark.percent ?? 0);
  const flag = host.isAnomaly(mark.key) ? '⚠ ' : '';
  const noted = host.notes?.some((n) => n.key === mark.key) ? ' ✎' : '';
  const collapsed = host.collapsedKeys.includes(mark.key) ? '▸ ' : '';
  const text = {
    name: mark.label,
    value,
    percent,
    all: `${mark.label} ${value} (${percent})`,
  }[host.labels];
  return `${collapsed}${flag}${text}${noted}`;
}

/** Executes nodeMark for WarHierarchyElement. */
export function nodeMark(host: HierarchyElementHost, mark: WarChartMark, index: number, content: SVGTemplateResult,): SVGTemplateResult {
  const hit =
    !host.search ||
    mark.label
      .toLocaleLowerCase(host.resolvedLocale)
      .includes(host.search.toLocaleLowerCase(host.resolvedLocale));
  const target = toNumber(field(mark.raw, host.targetField));
  const strong = host.emphasis.includes(mark.key);
  const missed = target !== null && mark.value < target;
  return svg`<g style=${cssomStyle({
    opacity: hit ? '1' : '0.25',
    '--node-stroke':
      strong || missed || host.isAnomaly(mark.key)
        ? 'var(--war-color-on-surface)'
        : 'var(--war-color-surface)',
    '--node-width': `${strong || missed || host.isAnomaly(mark.key) ? Math.max(3, host.borderWidth) : host.borderWidth}`,
    '--node-dash': missed ? '4 3' : 'none',
  })}>${host.mark(mark, index, content)}</g>`;
}

/** Executes shapeStyle for WarHierarchyElement. */
export function shapeStyle(host: HierarchyElementHost, mark: WarChartMark, index: number): string {
  return `fill:${host.fill(mark, index)};stroke:var(--node-stroke);stroke-width:var(--node-width);stroke-dasharray:var(--node-dash);${host.shadow ? 'filter:drop-shadow(0 2px 3px color-mix(in srgb, var(--war-color-on-surface) 45%, transparent))' : ''}`;
}

/** Executes draw for WarHierarchyElement. */
export function draw(host: HierarchyElementHost, marks: WarChartMark[], box: ChartBox,): SVGTemplateResult {
  const shapes = host.drawTree(host.visibleTree(marks), marks, box);
  const cx = box.width / 2;
  const cy = box.height / 2;
  return svg`<g
    part="viewport"
    @keydown=${(e: KeyboardEvent) => host.walk(e)}
    transform="translate(${cx + host.panX} ${cy + host.panY}) scale(${host.zoom}) translate(${-cx} ${-cy})"
  >${shapes}</g>`;
}
