export interface GridQueryDescriptor {
  /** Name the asset is registered under in the engine. */
  readonly asset: string;
  readonly columns: readonly string[];
  readonly select?: readonly string[];
  readonly filters?: readonly {
    column: string;
    op: 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte' | 'contains';
    value: unknown;
  }[];
  readonly sort?: readonly { column: string; direction: 'asc' | 'desc' }[];
  readonly offset: number;
  readonly limit: number;
}

export interface GridQueries {
  readonly page: { sql: string; params: unknown[] };
  readonly count: { sql: string; params: unknown[] };
}

const ops = {
  eq: '=',
  ne: '<>',
  lt: '<',
  lte: '<=',
  gt: '>',
  gte: '>=',
} as const;
const quote = (id: string) => `"${id.replace(/"/g, '""')}"`;

/** Throws for a column or asset outside the allowlist, so descriptors cannot inject SQL. */
export function buildGridQueries(d: GridQueryDescriptor): GridQueries {
  const allowed = new Set(d.columns);
  const check = (c: string) => {
    if (!allowed.has(c)) throw new Error(`Column "${c}" is not allowed`);
    return quote(c);
  };
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(d.asset))
    throw new Error('Invalid asset name');
  const params: unknown[] = [];
  const where = (d.filters ?? []).map((f) => {
    const col = check(f.column);
    if (f.op === 'contains') {
      params.push(`%${String(f.value).replace(/[%_\\]/g, '\\$&')}%`);
      return `${col} ILIKE ? ESCAPE '\\'`;
    }
    params.push(f.value);
    return `${col} ${ops[f.op]} ?`;
  });
  const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
  const select = (d.select ?? d.columns).map(check).join(', ');
  const order = (d.sort ?? []).map(
    (s) => `${check(s.column)} ${s.direction === 'desc' ? 'DESC' : 'ASC'}`,
  );
  const orderSql = order.length ? ` ORDER BY ${order.join(', ')}` : '';
  const limit = Math.max(0, Math.floor(d.limit));
  const offset = Math.max(0, Math.floor(d.offset));
  return {
    page: {
      sql: `SELECT ${select} FROM ${d.asset}${whereSql}${orderSql} LIMIT ${limit} OFFSET ${offset}`,
      params: [...params],
    },
    count: {
      sql: `SELECT COUNT(*) AS total FROM ${d.asset}${whereSql}`,
      params: [...params],
    },
  };
}
