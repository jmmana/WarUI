import type {
  DiagramConnector,
  DiagramJsonValue,
  DiagramNode,
} from './model.js';
import { layoutErTables } from './er.js';

/** Names of the source properties that feed each node field. Dot paths such as `profile.name` are allowed. */
export interface DiagramNodeFields {
  key?: string;
  text?: string;
  shape?: string;
  width?: string;
  height?: string;
  style?: string;
  x?: string;
  y?: string;
}

/** Names of the source properties that feed each edge field. */
export interface DiagramEdgeFields {
  key?: string;
  from?: string;
  to?: string;
  text?: string;
  style?: string;
  fromPort?: string;
  toPort?: string;
}

export const DEFAULT_NODE_FIELDS: Required<DiagramNodeFields> = {
  key: 'id',
  text: 'text',
  shape: 'shape',
  width: 'width',
  height: 'height',
  style: 'style',
  x: 'x',
  y: 'y',
};

export const DEFAULT_EDGE_FIELDS: Required<DiagramEdgeFields> = {
  key: 'id',
  from: 'from',
  to: 'to',
  text: 'text',
  style: 'style',
  fromPort: 'fromPort',
  toPort: 'toPort',
};

export interface DiagramBindingInput {
  nodes: readonly Record<string, unknown>[];
  edges?: readonly Record<string, unknown>[];
  nodeFields?: DiagramNodeFields;
  edgeFields?: DiagramEdgeFields;
  defaultWidth?: number;
  defaultHeight?: number;
}

export interface DiagramBindingResult {
  nodes: DiagramNode[];
  connectors: DiagramConnector[];
  /** Duplicate keys, dangling edges and mapped fields that do not exist; each field warns once. */
  warnings: string[];
}

/** Reads `a.b.c` from a value; arrays are indexed by number. */
export function readDiagramPath(source: unknown, path: string): unknown {
  let value: unknown = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

function hasPath(source: unknown, path: string): boolean {
  let value: unknown = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object' || !(part in value))
      return false;
    value = (value as Record<string, unknown>)[part];
  }
  return true;
}

function finite(value: unknown): number | undefined {
  const n = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
}

function asText(value: unknown): string {
  return typeof value === 'object' ? JSON.stringify(value) : `${value as string | number | boolean}`;
}

function toKey(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() ? value : undefined;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

function plainObject(value: unknown): Record<string, DiagramJsonValue> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (JSON.parse(JSON.stringify(value)) as Record<string, DiagramJsonValue>)
    : undefined;
}

/**
 * Turns plain application records into diagram nodes and connectors.
 * Keys are compared as strings, so `1` and `'1'` name the same node. Nodes
 * without both `x` and `y` get a layered layout position.
 */
export function bindDiagramData(input: DiagramBindingInput): DiagramBindingResult {
  const nf = { ...DEFAULT_NODE_FIELDS, ...stripUndefined(input.nodeFields) };
  const ef = { ...DEFAULT_EDGE_FIELDS, ...stripUndefined(input.edgeFields) };
  const warnings: string[] = [];
  const warned = new Set<string>();
  const missing = (kind: string, field: string, item: unknown, path: string) => {
    if (hasPath(item, path)) return;
    const id = `${kind}.${field}`;
    if (warned.has(id)) return;
    warned.add(id);
    // The defaults are optional; only an explicitly mapped property is worth a warning.
    const defaults = kind === 'node' ? DEFAULT_NODE_FIELDS : DEFAULT_EDGE_FIELDS;
    if (path !== (defaults as Record<string, string>)[field])
      warnings.push(`${kind}Fields.${field} maps to "${path}", which is missing.`);
  };
  const width = input.defaultWidth ?? 140;
  const height = input.defaultHeight ?? 56;
  const nodes: DiagramNode[] = [];
  const seen = new Set<string>();
  const needsLayout = new Set<string>();
  input.nodes.forEach((item, index) => {
    const key = toKey(readDiagramPath(item, nf.key));
    if (key === undefined) {
      missing('node', 'key', item, nf.key);
      warnings.push(`Node at index ${index} has no usable key and was skipped.`);
      return;
    }
    if (seen.has(key)) {
      warnings.push(`Duplicate node key "${key}"; the first one is used.`);
      return;
    }
    seen.add(key);
    for (const f of ['text', 'shape', 'width', 'height', 'style'] as const)
      missing('node', f, item, nf[f]);
    const rawText = readDiagramPath(item, nf.text);
    const text = rawText === undefined || rawText === null || rawText === '' ? key : asText(rawText);
    const shape = readDiagramPath(item, nf.shape);
    const x = finite(readDiagramPath(item, nf.x));
    const y = finite(readDiagramPath(item, nf.y));
    if (x === undefined || y === undefined) needsLayout.add(key);
    const style = plainObject(readDiagramPath(item, nf.style));
    nodes.push({
      id: key,
      type: 'process',
      x: x ?? 0,
      y: y ?? 0,
      width: Math.max(0, finite(readDiagramPath(item, nf.width)) ?? width),
      height: Math.max(0, finite(readDiagramPath(item, nf.height)) ?? height),
      ...(typeof shape === 'string' && shape ? { shape } : {}),
      ...(style ? { style: style } : {}),
      data: { label: text },
    });
  });
  const connectors: DiagramConnector[] = [];
  const occurrences = new Map<string, number>();
  const used = new Set<string>();
  (input.edges ?? []).forEach((item, index) => {
    const from = toKey(readDiagramPath(item, ef.from));
    const to = toKey(readDiagramPath(item, ef.to));
    if (from === undefined || to === undefined) {
      missing('edge', 'from', item, ef.from);
      missing('edge', 'to', item, ef.to);
      warnings.push(`Edge at index ${index} has no usable endpoints and was skipped.`);
      return;
    }
    if (!seen.has(from) || !seen.has(to)) {
      warnings.push(`Edge ${from} -> ${to} names a node that does not exist and was skipped.`);
      return;
    }
    for (const f of ['key', 'text', 'style', 'fromPort', 'toPort'] as const)
      missing('edge', f, item, ef[f]);
    const pair = `${from}->${to}`;
    const n = (occurrences.get(pair) ?? 0) + 1;
    occurrences.set(pair, n);
    // Generated keys derive from from+to+occurrence and stay stable across rebinding.
    let id = toKey(readDiagramPath(item, ef.key)) ?? `${pair}#${n}`;
    if (used.has(id)) {
      warnings.push(`Duplicate edge key "${id}"; the first one is used.`);
      return;
    }
    used.add(id);
    const text = readDiagramPath(item, ef.text);
    const style = plainObject(readDiagramPath(item, ef.style));
    const fromPort = toKey(readDiagramPath(item, ef.fromPort));
    const toPort = toKey(readDiagramPath(item, ef.toPort));
    const portOf = (nodeId: string, port: string | undefined) => {
      if (!port) return undefined;
      // A port that does not exist is ignored; the connector attaches to the node.
      return nodes.find((n) => n.id === nodeId)?.ports?.some((p) => p.id === port)
        ? port
        : undefined;
    };
    id = String(id);
    connectors.push({
      id,
      type: 'orthogonal',
      source: { nodeId: from, ...optionalPort(portOf(from, fromPort)) },
      target: { nodeId: to, ...optionalPort(portOf(to, toPort)) },
      targetDecorator: 'arrow',
      ...(text !== undefined && text !== null && text !== ''
        ? { labels: [{ text: asText(text), position: 0.5 }] }
        : {}),
      ...(style ? { style: style } : {}),
    });
  });
  if (needsLayout.size) {
    const positions = layoutErTables(nodes, connectors);
    for (const node of nodes) {
      if (!needsLayout.has(node.id)) continue;
      const at = positions.get(node.id);
      if (at) {
        node.x = at.x;
        node.y = at.y;
      }
    }
  }
  return { nodes, connectors, warnings };
}

function optionalPort(port: string | undefined): { portId?: string } {
  return port ? { portId: port } : {};
}

function stripUndefined<T extends object>(value: T | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(value ?? {}).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

export type DiagramReconcileMode = 'byKey' | 'replace';

export interface DiagramReconcileResult {
  nodes: DiagramNode[];
  connectors: DiagramConnector[];
  added: string[];
  removed: string[];
  updated: string[];
}

/**
 * Merges freshly bound data into the current diagram. With `byKey` nodes that
 * already exist keep their position (and size when `preserveLayout`), only new
 * nodes take the position from the bound data; with `replace` everything is
 * taken from the bound data.
 */
export function reconcileDiagramData(
  current: { nodes: readonly DiagramNode[]; connectors: readonly DiagramConnector[] },
  next: { nodes: readonly DiagramNode[]; connectors: readonly DiagramConnector[] },
  options: { mode?: DiagramReconcileMode; preserveLayout?: boolean } = {},
): DiagramReconcileResult {
  const mode = options.mode ?? 'byKey';
  const before = new Map(current.nodes.map((n) => [n.id, n]));
  const after = new Set(next.nodes.map((n) => n.id));
  const added = next.nodes.filter((n) => !before.has(n.id)).map((n) => n.id);
  const removed = current.nodes.filter((n) => !after.has(n.id)).map((n) => n.id);
  const updated: string[] = [];
  const nodes = next.nodes.map((n) => {
    const old = before.get(n.id);
    if (!old || mode === 'replace') return n;
    const preserve = options.preserveLayout !== false;
    const merged: DiagramNode = preserve
      ? { ...n, x: old.x, y: old.y }
      : { ...n };
    if (JSON.stringify(stripPosition(old)) !== JSON.stringify(stripPosition(merged)))
      updated.push(n.id);
    return merged;
  });
  return { nodes, connectors: [...next.connectors], added, removed, updated };
}

function stripPosition(n: DiagramNode): unknown {
  return { ...n, x: 0, y: 0 };
}
