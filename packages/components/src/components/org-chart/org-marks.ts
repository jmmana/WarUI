import type { WarChartMark } from '../chart-kit/chart-types.js';
import { buildOrgTree, type WarOrgChartNode } from './org-tree.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Walks visible org-chart subtrees in display order and builds coloured WarChartMark entries. */
function collectOrgMarks(host: OrgChartHost): WarChartMark[] {
  const marks: WarChartMark[] = [];
  const base = host.top[0]?.depth ?? 0;
  const visit = (node: WarOrgChartNode, siblings: number, at: number) => {
    const category = host.categoryOf(node);
    const index = Math.max(0, host.categories.indexOf(category));
    const mark: WarChartMark = {
      key: node.key,
      label: host.nameOf(node),
      value: host.rollupField ? host.rollupOf(node) : node.count,
      color: '',
      series: category || undefined,
      raw: node.raw,
    };
    mark.color = host.colorFor(mark, index);
    host.sizes.set(node.key, { siblings, at });
    marks.push(mark);
    const kids = host.shownKids(node, base);
    kids.forEach((kid, i) => visit(kid, kids.length, i + 1));
  };
  host.top.forEach((node, i) => visit(node, host.top.length, i + 1));
  return marks;
}

/** Executes buildMarks for WarOrgChart. */
export function buildMarks(host: OrgChartHost, records: unknown[]): WarChartMark[] {
  host.tree = buildOrgTree(records, {
    idField: host.idField,
    parentField: host.parentField,
    childrenField: host.childrenField,
    labelField: host.labelField,
    vacantField: host.vacantField,
    keyFn: host.keyFn,
    virtualRoot: host.virtualRoot,
    extra: host.extra,
  });
  if (host.sort !== 'none') {
    const collator = new Intl.Collator(host.resolvedLocale, {
      numeric: true,
    });
    const order = (a: WarOrgChartNode, b: WarOrgChartNode) =>
      host.sort === 'label'
        ? collator.compare(host.nameOf(a), host.nameOf(b))
        : (host.sort === 'asc' ? 1 : -1) * (a.count - b.count);
    const sorted = (list: WarOrgChartNode[]) => {
      list.sort(order);
      list.forEach((n) => sorted(n.children));
    };
    sorted(host.tree.roots);
  }
  const report = host.tree.issues.map((i) => i.message).join('\n');
  if (report && report !== host.reported)
    host.emit('data-warning', { warnings: host.tree.issues });
  host.reported = report;
  host.categories = [];
  for (const node of host.tree.nodes.values()) {
    const category = host.categoryOf(node);
    if (category && !host.categories.includes(category))
      host.categories.push(category);
  }
  return collectOrgMarks(host);
}
