import { field, toNumber } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { buildOrgTree, type OrgTree, type WarOrgChartIssue, type WarOrgChartNode } from './org-tree.js';
import { str } from './org-constants.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Computes issues for WarOrgChart. */
export function issues(host: OrgChartHost): WarOrgChartIssue[] {
  return [...host.tree.issues];
}

/** Executes validate for WarOrgChart. */
export function validate(host: OrgChartHost): WarOrgChartIssue[] {
  return host.issues;
}

/** Executes node for WarOrgChart. */
export function node(host: OrgChartHost, key: string): WarOrgChartNode | undefined {
  return host.tree.nodes.get(key);
}

/** Executes nameOf for WarOrgChart. */
export function nameOf(host: OrgChartHost, node: WarOrgChartNode): string {
  return String((field(node.raw, host.labelField) as string) ?? node.key);
}

/** Executes titleOf for WarOrgChart. */
export function titleOf(host: OrgChartHost, node: WarOrgChartNode): string {
  return String((field(node.raw, host.titleField) as string) ?? '');
}

/** Executes rollupOf for WarOrgChart. */
export function rollupOf(host: OrgChartHost, node: WarOrgChartNode): number {
  const own = toNumber(field(node.raw, host.rollupField)) ?? 0;
  return node.children.reduce((sum, k) => sum + host.rollupOf(k), own);
}

/** Executes tagsOf for WarOrgChart. */
export function tagsOf(host: OrgChartHost, node: WarOrgChartNode): string[] {
  const tags = host.tagsField ? field(node.raw, host.tagsField) : undefined;
  return Array.isArray(tags) ? tags.map(String) : [];
}

/** Executes categoryOf for WarOrgChart. */
export function categoryOf(host: OrgChartHost, node: WarOrgChartNode): string {
  if (!host.colorBy) return '';
  return str(field(node.raw, host.colorBy));
}

/** Executes matching for WarOrgChart. */
export function matching(host: OrgChartHost, node: WarOrgChartNode, query: string): boolean {
  const text = query.trim().toLowerCase();
  return (
    !!text &&
    host.searchFields.some((f) =>
      str(field(node.raw, f)).toLowerCase().includes(text),
    )
  );
}

/** Executes passes for WarOrgChart. */
export function passes(host: OrgChartHost, node: WarOrgChartNode): boolean {
  if (host.tagFilter && !host.tagsOf(node).includes(host.tagFilter))
    return false;
  return Object.entries(host.filters ?? {}).every(([name, wanted]) => {
    const value = field(node.raw, name);
    return Array.isArray(wanted)
      ? wanted.includes(value)
      : String(value) === String(wanted);
  });
}

/** Computes filtering for WarOrgChart. */
export function filtering(host: OrgChartHost): boolean {
  return !!host.tagFilter || Object.keys(host.filters ?? {}).length > 0;
}

/** Executes shownKids for WarOrgChart. */
export function shownKids(host: OrgChartHost, node: WarOrgChartNode, base: number): WarOrgChartNode[] {
  if (host.collapsed.includes(node.key)) return [];
  if (host.depth > 0 && node.depth - base >= host.depth - 1) return [];
  if (host.hasChildrenField && !node.children.length) return [];
  const kids = host.reportsOf(node);
  return host.filtering && host.filterMode === 'hide'
    ? kids.filter((k) => host.subtreeHas(k))
    : kids;
}

/** Executes isAssistant for WarOrgChart. */
export function isAssistant(host: OrgChartHost, node: WarOrgChartNode): boolean {
  return !!host.assistantField && !!field(node.raw, host.assistantField);
}

/** Executes reportsOf for WarOrgChart. */
export function reportsOf(host: OrgChartHost, node: WarOrgChartNode): WarOrgChartNode[] {
  return host.assistantField
    ? node.children.filter((k) => !host.isAssistant(k))
    : node.children;
}

/** Executes getAssistants for WarOrgChart. */
export function getAssistants(host: OrgChartHost, key: string): string[] {
  return (host.node(key)?.children ?? [])
    .filter((k) => host.isAssistant(k))
    .map((k) => k.key);
}

/** Executes subtreeHas for WarOrgChart. */
export function subtreeHas(host: OrgChartHost, node: WarOrgChartNode): boolean {
  return host.passes(node) || node.children.some((k) => host.subtreeHas(k));
}

/** Computes top for WarOrgChart. */
export function top(host: OrgChartHost): WarOrgChartNode[] {
  const root = host.rootId ? host.node(host.rootId) : undefined;
  return root ? [root] : host.tree.roots;
}

/** Executes legendKey for WarOrgChart. */
export function legendKey(host: OrgChartHost, mark: WarChartMark): string {
  return mark.series ?? mark.key;
}

/** Executes direct for WarOrgChart. */
export function direct(host: OrgChartHost, node: WarOrgChartNode): number {
  return node.children.length;
}

/** Executes describe for WarOrgChart. */
export function describe(host: OrgChartHost, mark: WarChartMark): string {
  const node = host.node(mark.key);
  if (!node) return mark.label;
  const place = host.sizes.get(mark.key);
  const title = host.titleOf(node);
  const reports = host.direct(node);
  return [
    mark.label,
    title,
    node.vacant ? 'vacant position' : '',
    `level ${node.depth + 1}`,
    place ? `${place.at} of ${place.siblings}` : '',
    reports ? `${reports} direct reports` : '',
    host.rollupField ? `total ${host.formatValue(mark.value)}` : '',
  ]
    .filter(Boolean)
    .join(', ')
    .concat(host.delta(mark));
}

/** Executes compareValue for WarOrgChart. */
export function compareValue(host: OrgChartHost, mark: WarChartMark): number | undefined {
  if (!host.compareData) return undefined;
  const before = host.compareTree().nodes.get(mark.key);
  return before ? before.count : undefined;
}

/** Executes compareTree for WarOrgChart. */
export function compareTree(host: OrgChartHost): OrgTree {
  const data = host.compareData ?? [];
  if (host.compareCache?.data !== data)
    host.compareCache = {
      data,
      tree: buildOrgTree(data, {
        idField: host.idField,
        parentField: host.parentField,
        childrenField: host.childrenField,
        labelField: host.labelField,
        vacantField: host.vacantField,
        keyFn: host.keyFn,
        virtualRoot: '',
        extra: new Map(),
      }),
    };
  return host.compareCache.tree;
}

/** Executes tooltipContent for WarOrgChart. */
export function tooltipContent(host: OrgChartHost, mark: WarChartMark): unknown {
  return host.tooltipFormat ? host.tooltipFormat(mark) : host.describe(mark);
}

/** Executes getTableData for WarOrgChart. */
export function getTableData(host: OrgChartHost): WarChartTableData {
  const text = host.text;
  return {
    header: [text.item, 'Direct reports', text.total],
    rows: host.visible().map((mark) => {
      const node = host.node(mark.key)!;
      return {
        key: mark.key,
        datum: mark.raw,
        category: [
          mark.label,
          host.titleOf(node),
          node.parent && node.parent !== '__root__'
            ? `reports to ${host.nameOf(host.node(node.parent)!)}`
            : '',
        ]
          .filter(Boolean)
          .join(', '),
        values: [host.direct(node), mark.value],
      };
    }),
  };
}
