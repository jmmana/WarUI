import type {
  DiagramConnector,
  DiagramDecoratorShape,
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

/** How `war-diagram` draws its ER tables (`tableOptions`). */
export interface DiagramTableOptions {
  collapsedColumns?: number;
  colors?: Record<string, string>;
  autoColors?: boolean;
  notes?: string[];
  flowLegend?: boolean | string;
}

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

const DECORATORS: Record<ErCardinality, DiagramDecoratorShape> = {
  one: 'er-one',
  many: 'crows-foot',
  'zero-one': 'er-zero-one',
  'zero-many': 'er-zero-many',
  'one-many': 'er-one-many',
};

export interface ErRelationshipOptions {
  sourceCard?: ErCardinality;
  targetCard?: ErCardinality;
  label?: string;
  /** Identifying relationships are drawn solid, non-identifying ones dashed. */
  identifying?: boolean;
  /** `orthogonal` (default), `bezier` or `straight`. */
  routing?: string;
}

/** Applies relationship settings to a connector, keeping decorators, label and line style in step. */
export function applyErRelationship(
  connector: DiagramConnector,
  options: ErRelationshipOptions,
): DiagramConnector {
  const data = { ...connector.data } as Record<string, DiagramJsonValue>;
  if (options.sourceCard) data.sourceCard = options.sourceCard;
  if (options.targetCard) data.targetCard = options.targetCard;
  if (options.label !== undefined) data.label = options.label;
  if (options.identifying !== undefined) data.identifying = options.identifying;
  data.er = true;
  const next: DiagramConnector = { ...connector, data };
  const sourceCard = erCardinalityOf(next, 'source');
  const targetCard = erCardinalityOf(next, 'target');
  next.sourceDecorator = { shape: DECORATORS[sourceCard], size: 12 };
  next.targetDecorator = { shape: DECORATORS[targetCard], size: 12 };
  if (options.routing) next.type = options.routing;
  next.style = {
    ...connector.style,
    dash: data.identifying === false ? 'dashed' : 'solid',
  };
  const label = typeof data.label === 'string' ? data.label : '';
  next.labels = label ? [{ text: label, position: 0.5 }] : [];
  return next;
}

export function createErRelationship(
  id: string,
  source: { nodeId: string; portId: string },
  target: { nodeId: string; portId: string },
  options: ErRelationshipOptions = {},
): DiagramConnector {
  return applyErRelationship(
    { id, type: 'orthogonal', source, target },
    { sourceCard: 'one', targetCard: 'many', ...options },
  );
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

export interface ErEntityAttribute {
  name: string;
  type?: string;
  key?: 'pk' | 'fk' | 'unique';
  nullable?: boolean;
}

export interface ErEntity {
  id: string;
  name?: string;
  attributes: ErEntityAttribute[];
  x?: number;
  y?: number;
}

export interface ErEntityRelationship {
  id?: string;
  from: { entity: string; attribute?: string };
  to: { entity: string; attribute?: string };
  /** Cardinality at the `from` and `to` ends; defaults one / many. */
  cardinality?: { from?: ErCardinality; to?: ErCardinality };
  label?: string;
  identifying?: boolean;
}

export interface ErDiagramInput {
  diagramType?: 'er';
  entities: ErEntity[];
  relationships?: ErEntityRelationship[];
  /** Attach connectors to the column rows (default) instead of the table. */
  attachToRow?: boolean;
}

/**
 * Builds table nodes and crow's-foot relationships from entities and
 * relationships. Entities without coordinates are placed with the layered
 * layout. Unknown entities or attributes are reported in `warnings`.
 */
export function createErDiagram(input: ErDiagramInput): {
  nodes: DiagramNode[];
  connectors: DiagramConnector[];
  warnings: string[];
} {
  const warnings: string[] = [];
  const columnIds = new Map<string, Map<string, string>>();
  const nodes = input.entities.map((e) => {
    const ids = new Map<string, string>();
    const columns: ErColumn[] = e.attributes.map((a, i) => {
      const id = `${a.name.toLowerCase().replace(/[^a-z0-9_]+/g, '_') || 'col'}_${i}`;
      ids.set(a.name, id);
      return {
        id,
        name: a.name,
        type: a.type ?? 'TEXT',
        ...(a.key === 'pk' ? { pk: true } : {}),
        ...(a.key === 'fk' ? { fk: true } : {}),
        ...(a.key === 'unique' ? { unique: true } : {}),
        ...(a.nullable ? { nullable: true } : {}),
      };
    });
    columnIds.set(e.id, ids);
    return createErTableNode({ id: e.id, name: e.name ?? e.id, x: e.x ?? 0, y: e.y ?? 0, columns });
  });
  const connectors: DiagramConnector[] = [];
  (input.relationships ?? []).forEach((r, i) => {
    const a = columnIds.get(r.from.entity);
    const b = columnIds.get(r.to.entity);
    if (!a || !b) {
      warnings.push(`Relationship ${i} names an unknown entity.`);
      return;
    }
    const end = (entity: string, ids: Map<string, string>, attr: string | undefined, side: 'r' | 'l') => {
      const col = attr ? ids.get(attr) : undefined;
      if (attr && !col) warnings.push(`Entity ${entity} has no attribute "${attr}".`);
      return input.attachToRow === false || !col
        ? { nodeId: entity }
        : { nodeId: entity, portId: `${col}:${side}` };
    };
    connectors.push(
      createErRelationship(
        r.id ?? `${r.from.entity}-${r.to.entity}-${i}`,
        end(r.from.entity, a, r.from.attribute, 'r') as { nodeId: string; portId: string },
        end(r.to.entity, b, r.to.attribute, 'l') as { nodeId: string; portId: string },
        {
          sourceCard: r.cardinality?.from ?? 'one',
          targetCard: r.cardinality?.to ?? 'many',
          label: r.label,
          identifying: r.identifying,
        },
      ),
    );
  });
  if (input.entities.some((e) => e.x === undefined || e.y === undefined)) {
    const at = layoutErTables(nodes, connectors);
    input.entities.forEach((e, i) => {
      const p = at.get(e.id);
      if (p && (e.x === undefined || e.y === undefined)) {
        nodes[i]!.x = p.x;
        nodes[i]!.y = p.y;
      }
    });
  }
  return { nodes, connectors, warnings };
}
