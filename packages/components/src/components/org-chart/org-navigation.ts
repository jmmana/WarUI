import { loadFeature } from '../../base/features.js';
import { field } from '../chart-kit/chart-element.js';
import { chainOf } from './org-tree.js';
import type { WarOrgChartTourStep } from './org-types.js';
import type { OrgChartHost } from './org-host.js';

/** Executes isCollapsed for WarOrgChart. */
export function isCollapsed(host: OrgChartHost, key: string): boolean {
  return host.collapsed.includes(key);
}

/** Executes toggle for WarOrgChart. */
export function toggle(host: OrgChartHost, key: string, open?: boolean): void {
  const node = host.node(key);
  if (!node) return;
  const lazy =
    !!host.hasChildrenField &&
    !node.children.length &&
    !!field(node.raw, host.hasChildrenField);
  open ??= host.isCollapsed(key) || lazy;
  host.usage.toggles++;
  if (open && lazy && host.loadChildren && !host.loading_.has(key)) {
    host.loading_.add(key);
    void host.loadChildren(node.raw)
      .then((records) => {
        host.extra.set(key, records);
        host.loaded++;
        host.emit('load', { key, count: records.length });
      })
      .finally(() => host.loading_.delete(key));
  }
  host.collapsed = open
    ? host.collapsed.filter((k) => k !== key)
    : [...host.collapsed, key];
  host.emit('toggle', { key, expanded: open });
}

/** Executes expandAll for WarOrgChart. */
export function expandAll(host: OrgChartHost): void {
  host.collapsed = [];
  host.depth = 0;
}

/** Executes collapseAll for WarOrgChart. */
export function collapseAll(host: OrgChartHost): void {
  host.collapsed = [...host.tree.nodes.values()]
    .filter((n) => n.children.length)
    .map((n) => n.key);
}

/** Executes setDepth for WarOrgChart. */
export function setDepth(host: OrgChartHost, levels: number): void {
  host.collapsed = [];
  host.depth = Math.max(0, levels);
}

/** Executes setRoot for WarOrgChart. */
export function setRoot(host: OrgChartHost, key: string): void {
  host.rootId = key && host.node(key) ? key : '';
  host.pan = [0, 0];
}

/** Executes focusNode for WarOrgChart. */
export function focusNode(host: OrgChartHost, key: string): void {
  const chain = chainOf(host.tree, key).slice(1);
  host.collapsed = host.collapsed.filter((k) => !chain.includes(k));
  void host.updateComplete.then(() => {
    const placed = host.layout?.placed.find((p) => p.node.key === key);
    if (!placed) return;
    const z = host.effectiveZoom();
    const box = host.lastBox;
    const origin = host.origin();
    host.pan = [
      box.width / 2 - (placed.x + placed.width / 2) * z - origin[0],
      box.height / 2 - (placed.y + placed.height / 2) * z - origin[1],
    ];
    host.focusItem(key);
  });
}

/** Executes startTour for WarOrgChart. */
export function startTour(host: OrgChartHost, steps: WarOrgChartTourStep[]): void {
  host.tourSteps = steps.filter((s) => host.node(s.key));
  host.tourIndex = -1;
  if (host.tourSteps.length) host.stepTour(1);
}

/** Computes tourPosition for WarOrgChart. */
export function tourPosition(host: OrgChartHost): { index: number; total: number } | undefined {
  return host.tourIndex < 0
    ? undefined
    : { index: host.tourIndex, total: host.tourSteps.length };
}

/** Executes stepTour for WarOrgChart. */
export function stepTour(host: OrgChartHost, direction: 1 | -1 = 1): void {
  if (host.tourIndex < 0 && direction === 1 && !host.tourSteps.length) return;
  const next = host.tourIndex + direction;
  if (next >= host.tourSteps.length) return host.endTour();
  if (next < 0) return;
  host.tourIndex = next;
  const step = host.tourSteps[next]!;
  host.highlightKeys = [step.key];
  host.focusNode(step.key);
  host.say(step.text ?? host.nameOf(host.node(step.key)!));
  host.emit('tour-step', { index: next, key: step.key });
}

/** Executes endTour for WarOrgChart. */
export function endTour(host: OrgChartHost): void {
  host.tourIndex = -1;
  host.highlightKeys = [];
}

/** Opens the inline editor of a node. */
export function handleEditStart(host: OrgChartHost, key: string): void {
  if (!host.inlineEdit || !host.node(key)) return;
  host.editing = key;
  // Without its code there is no editor on screen: do not stay in editing.
  void loadFeature(host, 'editing').then((feature) => {
    if (!feature) host.editing = '';
  });
}

/** Executes highlightPath for WarOrgChart. */
export function highlightPath(host: OrgChartHost, key: string): void {
  host.highlightKeys = key ? chainOf(host.tree, key) : [];
}

/** Executes search for WarOrgChart. */
export function search(host: OrgChartHost, query: string): string[] {
  host.usage.searches++;
  const found = [...host.tree.nodes.values()].filter((n) =>
    host.matching(n, query),
  );
  const open = new Set(
    found.flatMap((n) => chainOf(host.tree, n.key).slice(1)),
  );
  host.collapsed = host.collapsed.filter((k) => !open.has(k));
  host.highlightKeys = found.map((n) => n.key);
  return host.highlightKeys;
}

// The old names stay importable from this path (deep imports of `./components/*`).
export { handleEditStart as startEdit };
export { setNodeName as finishEdit } from './features/editing.js';
