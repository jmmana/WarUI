import { chainOf, type WarOrgChartNode } from './org-tree.js';
import { str } from './org-constants.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Executes effectiveZoom for WarOrgChart. */
export function effectiveZoom(host: OrgChartHost): number {
  const size = host.layout;
  if (!host.autoFit || !size) return host.zoom;
  return Math.min(
    1,
    host.lastBox.width / size.width,
    host.lastBox.height / size.height,
  );
}

/** Executes origin for WarOrgChart. */
export function origin(host: OrgChartHost): [number, number] {
  const size = host.layout;
  if (!size) return [0, 0];
  const z = host.effectiveZoom();
  const free = (room: number, own: number) =>
    own < room || host.autoFit ? (room - own) / 2 : 0;
  return [
    free(host.lastBox.width, size.width * z),
    host.autoFit ? free(host.lastBox.height, size.height * z) : 0,
  ];
}

/** Executes zoomIn for WarOrgChart. */
export function zoomIn(host: OrgChartHost): void {
  host.autoFit = false;
  host.zoom = Math.min(3, Math.round((host.zoom + 0.2) * 100) / 100);
}

/** Executes zoomOut for WarOrgChart. */
export function zoomOut(host: OrgChartHost): void {
  host.autoFit = false;
  host.zoom = Math.max(0.2, Math.round((host.zoom - 0.2) * 100) / 100);
}

/** Executes fit for WarOrgChart. */
export function fit(host: OrgChartHost): void {
  const size = host.layout;
  host.autoFit = false;
  host.pan = [0, 0];
  host.zoom = size
    ? Math.round(
        Math.min(
          1,
          host.lastBox.width / size.width,
          host.lastBox.height / size.height,
        ) * 100,
      ) / 100
    : 1;
}

/** Executes getRecords for WarOrgChart. */
export function getRecords(host: OrgChartHost): Record<string, unknown>[] {
  return [...host.tree.nodes.values()]
    .filter((n) => n.key !== '__root__')
    .map((n) => {
      const rest = { ...((n.raw ?? {}) as Record<string, unknown>) };
      delete rest[host.childrenField];
      return {
        ...rest,
        [host.idField]: n.key,
        [host.parentField]:
          n.parent && n.parent !== '__root__' ? n.parent : undefined,
      };
    });
}

/** Executes apply for WarOrgChart. */
export function apply(host: OrgChartHost, records: unknown[], kind: string, detail: object): void {
  host.undoStack.push(host.data);
  host.redoStack = [];
  host.data = records;
  host.extra.clear();
  host.usage.edits++;
  host.emit('change', { kind, ...detail });
}

/** Executes add for WarOrgChart. */
export function add(host: OrgChartHost, record: Record<string, unknown>, parent?: string): string {
  const id = String(
    str(record[host.idField]) || `new-${host.tree.nodes.size + 1}`,
  );
  host.apply(
    [
      ...host.getRecords(),
      { ...record, [host.idField]: id, [host.parentField]: parent },
    ],
    'add',
    { key: id, parent },
  );
  return id;
}

/** Executes edit for WarOrgChart. */
export function edit(host: OrgChartHost, key: string, patch: Record<string, unknown>): void {
  host.apply(
    host.getRecords().map((r) =>
      String(r[host.idField]) === key ? { ...r, ...patch } : r,
    ),
    'update',
    { key },
  );
}

/** Executes removeNode for WarOrgChart. */
export function removeNode(host: OrgChartHost, key: string, subtree = false): void {
  const node = host.node(key);
  if (!node) return;
  const gone = new Set<string>([key]);
  if (subtree) {
    const take = (n: WarOrgChartNode): void =>
      n.children.forEach((k) => {
        gone.add(k.key);
        take(k);
      });
    take(node);
  }
  host.apply(
    host.getRecords()
      .filter((r) => !gone.has(String(r[host.idField])))
      .map((r) =>
        String(r[host.parentField]) === key
          ? { ...r, [host.parentField]: node.parent }
          : r,
      ),
    'remove',
    { key },
  );
}

/** Executes move for WarOrgChart. */
export function move(host: OrgChartHost, key: string, parent: string | undefined): boolean {
  if (key === parent || (parent && chainOf(host.tree, parent).includes(key)))
    return false;
  host.apply(
    host.getRecords().map((r) =>
      String(r[host.idField]) === key
        ? { ...r, [host.parentField]: parent }
        : r,
    ),
    'move',
    { key, parent },
  );
  return true;
}

/** Computes canUndo for WarOrgChart. */
export function canUndo(host: OrgChartHost): boolean {
  return host.undoStack.length > 0;
}

/** Computes canRedo for WarOrgChart. */
export function canRedo(host: OrgChartHost): boolean {
  return host.redoStack.length > 0;
}

/** Executes undo for WarOrgChart. */
export function undo(host: OrgChartHost): void {
  const before = host.undoStack.pop();
  if (!before) return;
  host.redoStack.push(host.data);
  host.data = before;
  host.emit('change', { kind: 'undo' });
}

/** Executes redo for WarOrgChart. */
export function redo(host: OrgChartHost): void {
  const after = host.redoStack.pop();
  if (!after) return;
  host.undoStack.push(host.data);
  host.data = after;
  host.emit('change', { kind: 'redo' });
}

/** Executes startScenario for WarOrgChart. */
export function startScenario(host: OrgChartHost): void {
  host.baseline = host.data;
  host.compareData = host.data;
}

/** Computes inScenario for WarOrgChart. */
export function inScenario(host: OrgChartHost): boolean {
  return host.baseline !== undefined;
}

/** Executes commit for WarOrgChart. */
export function commit(host: OrgChartHost): void {
  host.baseline = undefined;
  host.compareData = undefined;
}

/** Executes discard for WarOrgChart. */
export function discard(host: OrgChartHost): void {
  if (!host.baseline) return;
  host.data = host.baseline;
  host.baseline = undefined;
  host.compareData = undefined;
  host.undoStack = [];
  host.redoStack = [];
}

/** Executes exportData for WarOrgChart. */
export function exportData(host: OrgChartHost): string {
  return JSON.stringify(host.getRecords(), null, 2);
}

/** Executes importData for WarOrgChart. */
export function importData(host: OrgChartHost, text: string): boolean {
  try {
    const records: unknown = JSON.parse(text);
    if (!Array.isArray(records)) return false;
    host.apply(records, 'import', { count: records.length });
    return true;
  } catch {
    return false;
  }
}
