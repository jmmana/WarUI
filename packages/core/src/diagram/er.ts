import type {
  DiagramConnector,
  DiagramJsonValue,
  DiagramNode,
  DiagramPoint,
  DiagramPort,
} from './model.js';

/** Relationship end notation (crow's foot). */
export type ErCardinality =
  'one' | 'many' | 'zero-one' | 'zero-many' | 'one-many';

export const ER_CARDINALITIES: readonly ErCardinality[] = [
  'one',
  'many',
  'zero-one',
  'zero-many',
  'one-many',
];

export const ER_SQL_TYPES: readonly string[] = [
  'INTEGER',
  'BIGINT',
  'SMALLINT',
  'SERIAL',
  'UUID',
  'VARCHAR(255)',
  'TEXT',
  'BOOLEAN',
  'DATE',
  'TIMESTAMP',
  'NUMERIC(10,2)',
  'JSON',
];

export interface ErColumn {
  id: string;
  name: string;
  type: string;
  pk?: boolean;
  fk?: boolean;
  unique?: boolean;
  nullable?: boolean;
}

export interface ErTable {
  id: string;
  name: string;
  x: number;
  y: number;
  width?: number;
  columns: ErColumn[];
}

export const ER_HEADER_HEIGHT = 32;
export const ER_ROW_HEIGHT = 26;
export const ER_MIN_WIDTH = 200;
export const ER_NODE_TYPE = 'er-table';

export function erColumnsOf(node: DiagramNode): ErColumn[] {
  const raw = node.data?.columns;
  return Array.isArray(raw) ? (raw as unknown as ErColumn[]) : [];
}

export function erTableHeight(columnCount: number): number {
  return ER_HEADER_HEIGHT + Math.max(1, columnCount) * ER_ROW_HEIGHT + 6;
}

/** Ports for every column, one on each side of the table. */
export function erColumnPorts(
  columns: readonly ErColumn[],
  width: number,
): DiagramPort[] {
  return columns.flatMap((column, index) => {
    const y = ER_HEADER_HEIGHT + index * ER_ROW_HEIGHT + ER_ROW_HEIGHT / 2;
    return [
      { id: `${column.id}:l`, x: 0, y, direction: 'bidirectional' as const },
      {
        id: `${column.id}:r`,
        x: width,
        y,
        direction: 'bidirectional' as const,
      },
    ];
  });
}

/** Builds the diagram node that represents a table. */
export function createErTableNode(table: ErTable): DiagramNode {
  const width = Math.max(ER_MIN_WIDTH, table.width ?? ER_MIN_WIDTH);
  return {
    id: table.id,
    type: ER_NODE_TYPE,
    x: table.x,
    y: table.y,
    width,
    height: erTableHeight(table.columns.length),
    ports: erColumnPorts(table.columns, width),
    data: {
      label: table.name,
      columns: table.columns.map((c) => ({ ...c })) as DiagramJsonValue,
    },
  };
}

/** Recomputes size and ports after the columns or width changed. */
export function refreshErTableNode(node: DiagramNode): DiagramNode {
  const columns = erColumnsOf(node);
  const width = Math.max(ER_MIN_WIDTH, node.width);
  return {
    ...node,
    width,
    height: erTableHeight(columns.length),
    ports: erColumnPorts(columns, width),
  };
}

export function erCardinalityOf(
  connector: DiagramConnector,
  end: 'source' | 'target',
): ErCardinality {
  const value =
    connector.data?.[end === 'source' ? 'sourceCard' : 'targetCard'];
  return ER_CARDINALITIES.includes(value as ErCardinality)
    ? (value as ErCardinality)
    : end === 'source'
      ? 'one'
      : 'many';
}

export function createErRelationship(
  id: string,
  source: { nodeId: string; portId: string },
  target: { nodeId: string; portId: string },
  options: {
    sourceCard?: ErCardinality;
    targetCard?: ErCardinality;
    label?: string;
  } = {},
): DiagramConnector {
  return {
    id,
    type: 'er-relationship',
    source,
    target,
    data: {
      sourceCard: options.sourceCard ?? 'one',
      targetCard: options.targetCard ?? 'many',
      label: options.label ?? '',
    },
  };
}

export interface ErValidationOptions {
  allowSelfReference?: boolean;
}

/** Returns an error message, or undefined when the relationship is valid. */
export function validateErRelationship(
  existing: readonly DiagramConnector[],
  source: { nodeId: string; portId?: string },
  target: { nodeId: string; portId?: string },
  options: ErValidationOptions = {},
  ignoreId?: string,
): string | undefined {
  if (!options.allowSelfReference && source.nodeId === target.nodeId)
    return 'A table cannot reference itself.';
  if (source.nodeId === target.nodeId && source.portId === target.portId)
    return 'A column cannot reference itself.';
  const duplicate = existing.some(
    (c) =>
      c.id !== ignoreId &&
      ((c.source.nodeId === source.nodeId &&
        c.source.portId === source.portId &&
        c.target.nodeId === target.nodeId &&
        c.target.portId === target.portId) ||
        (c.source.nodeId === target.nodeId &&
          c.source.portId === target.portId &&
          c.target.nodeId === source.nodeId &&
          c.target.portId === source.portId)),
  );
  return duplicate ? 'That relationship already exists.' : undefined;
}

/** Absolute position of a port, or the node centre when there is no port. */
export function erPortPoint(
  node: DiagramNode,
  portId: string | undefined,
): DiagramPoint {
  const port = node.ports?.find((p) => p.id === portId);
  return port
    ? { x: node.x + port.x, y: node.y + port.y }
    : { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

export type ErSide = 'l' | 'r';

export function erPortSide(portId: string | undefined): ErSide {
  return portId?.endsWith(':l') ? 'l' : 'r';
}

export type ErRouting = 'orthogonal' | 'curved' | 'straight';

export interface ErRoute {
  /** SVG path data. */
  d: string;
  /** Points of the polyline, first and last are the endpoints. */
  points: DiagramPoint[];
  /** Direction (unit vector) leaving the start point. */
  startDir: DiagramPoint;
  endDir: DiagramPoint;
  /** Middle point, for labels. */
  mid: DiagramPoint;
}

const STUB = 24;

/** Routes a relationship between two column ports. */
export function routeErRelationship(
  from: DiagramPoint,
  fromSide: ErSide,
  to: DiagramPoint,
  toSide: ErSide,
  routing: ErRouting = 'orthogonal',
): ErRoute {
  const sd = { x: fromSide === 'l' ? -1 : 1, y: 0 };
  const ed = { x: toSide === 'l' ? -1 : 1, y: 0 };
  if (routing === 'straight') {
    return {
      d: `M${from.x} ${from.y}L${to.x} ${to.y}`,
      points: [from, to],
      startDir: { x: Math.sign(to.x - from.x) || sd.x, y: 0 },
      endDir: { x: Math.sign(from.x - to.x) || ed.x, y: 0 },
      mid: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 },
    };
  }
  const a = { x: from.x + sd.x * STUB, y: from.y };
  const b = { x: to.x + ed.x * STUB, y: to.y };
  if (routing === 'curved') {
    const reach = Math.max(STUB * 2, Math.abs(to.x - from.x) / 2);
    const c1 = { x: from.x + sd.x * reach, y: from.y };
    const c2 = { x: to.x + ed.x * reach, y: to.y };
    return {
      d: `M${from.x} ${from.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`,
      points: [from, to],
      startDir: sd,
      endDir: ed,
      mid: {
        x: (from.x + 3 * c1.x + 3 * c2.x + to.x) / 8,
        y: (from.y + 3 * c1.y + 3 * c2.y + to.y) / 8,
      },
    };
  }
  let points: DiagramPoint[];
  const facing =
    (fromSide === 'r' && toSide === 'l' && to.x - from.x >= STUB * 2) ||
    (fromSide === 'l' && toSide === 'r' && from.x - to.x >= STUB * 2);
  if (facing) {
    const mx = (from.x + to.x) / 2;
    points = [from, { x: mx, y: from.y }, { x: mx, y: to.y }, to];
  } else {
    const outerX = sd.x > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x);
    const sameSide = fromSide === toSide;
    const x = sameSide ? outerX : (a.x + b.x) / 2;
    points = [from, a, { x, y: a.y }, { x, y: b.y }, b, to];
  }
  const compact = points.filter(
    (p, i) => i === 0 || p.x !== points[i - 1]!.x || p.y !== points[i - 1]!.y,
  );
  const mid = compact[Math.floor(compact.length / 2)]!;
  const prev = compact[Math.floor(compact.length / 2) - 1] ?? mid;
  return {
    d: compact.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(''),
    points: compact,
    startDir: sd,
    endDir: ed,
    mid: { x: (mid.x + prev.x) / 2, y: (mid.y + prev.y) / 2 },
  };
}

export interface ErMarkerShape {
  /** SVG path data in a frame whose origin is the table edge and +x points away from the table. */
  d: string;
  /** Optional circle (zero marker) centre x and radius. */
  circle?: { cx: number; r: number };
}

/** Crow's foot glyph; the frame has its origin at the port, +x away from it. */
export function erMarkerShape(cardinality: ErCardinality): ErMarkerShape {
  const bar = (x: number): string => `M${x} -7L${x} 7`;
  const foot = 'M16 0L0 -8M16 0L0 8M16 0L0 0';
  switch (cardinality) {
    case 'one':
      return { d: `${bar(10)}${bar(15)}` };
    case 'many':
      return { d: foot };
    case 'zero-one':
      return { d: bar(10), circle: { cx: 20, r: 5 } };
    case 'zero-many':
      return { d: foot, circle: { cx: 24, r: 5 } };
    case 'one-many':
      return { d: `${foot}${bar(20)}` };
  }
}

/** Places a marker at an endpoint: rotation in degrees for direction `dir`. */
export function erMarkerTransform(
  point: DiagramPoint,
  dir: DiagramPoint,
): string {
  const angle = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
  return `translate(${point.x} ${point.y}) rotate(${angle})`;
}

/** Simple left-to-right layered layout; returns new positions by node id. */
export function layoutErTables(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap = { x: 120, y: 48 },
): Map<string, DiagramPoint> {
  const layer = new Map<string, number>();
  for (const n of nodes) layer.set(n.id, 0);
  for (let pass = 0; pass < nodes.length; pass += 1) {
    let changed = false;
    for (const c of connectors) {
      if (c.source.nodeId === c.target.nodeId) continue;
      const next = (layer.get(c.source.nodeId) ?? 0) + 1;
      if (next > (layer.get(c.target.nodeId) ?? 0) && next <= nodes.length) {
        layer.set(c.target.nodeId, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  const columns = new Map<number, DiagramNode[]>();
  for (const n of nodes) {
    const l = layer.get(n.id) ?? 0;
    columns.set(l, [...(columns.get(l) ?? []), n]);
  }
  const result = new Map<string, DiagramPoint>();
  let x = 0;
  for (const l of [...columns.keys()].sort((p, q) => p - q)) {
    const list = columns.get(l)!;
    let y = 0;
    for (const n of list) {
      result.set(n.id, { x, y });
      y += n.height + gap.y;
    }
    x += Math.max(...list.map((n) => n.width)) + gap.x;
  }
  return result;
}

function tableName(node: DiagramNode): string {
  const label = node.data?.label;
  return typeof label === 'string' ? label : node.id;
}

function sqlIdent(name: string): string {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name)
    ? name
    : `"${name.replace(/"/g, '""')}"`;
}

/** CREATE TABLE statements for the tables, with foreign keys from relationships. */
export function exportErSql(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
): string {
  const tables = nodes.filter((n) => n.type === ER_NODE_TYPE);
  const byId = new Map(tables.map((n) => [n.id, n]));
  const colName = (nodeId: string, portId?: string): string | undefined => {
    const node = byId.get(nodeId);
    const id = portId?.replace(/:[lr]$/, '');
    return node ? erColumnsOf(node).find((c) => c.id === id)?.name : undefined;
  };
  return tables
    .map((node) => {
      const columns = erColumnsOf(node);
      const lines = columns.map(
        (c) =>
          `  ${sqlIdent(c.name)} ${c.type}${c.nullable === false || c.pk ? ' NOT NULL' : ''}${c.unique && !c.pk ? ' UNIQUE' : ''}`,
      );
      const pks = columns.filter((c) => c.pk).map((c) => sqlIdent(c.name));
      if (pks.length) lines.push(`  PRIMARY KEY (${pks.join(', ')})`);
      for (const rel of connectors) {
        // The "one" side is referenced; the foreign key lives on the other side.
        const srcMany = /many/.test(erCardinalityOf(rel, 'source'));
        const tgtMany = /many/.test(erCardinalityOf(rel, 'target'));
        const child = srcMany && !tgtMany ? rel.source : rel.target;
        const parent = child === rel.source ? rel.target : rel.source;
        if (child.nodeId !== node.id) continue;
        const from = colName(child.nodeId, child.portId);
        const to = colName(parent.nodeId, parent.portId);
        const parentNode = byId.get(parent.nodeId);
        if (from && to && parentNode)
          lines.push(
            `  FOREIGN KEY (${sqlIdent(from)}) REFERENCES ${sqlIdent(tableName(parentNode))} (${sqlIdent(to)})`,
          );
      }
      return `CREATE TABLE ${sqlIdent(tableName(node))} (\n${lines.join(',\n')}\n);`;
    })
    .join('\n\n');
}
