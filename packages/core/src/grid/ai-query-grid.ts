/** Whether SQL is a single read-only statement. */
export function isReadOnlySql(sql: string): boolean {
  const s = sql.trim().replace(/;+\s*$/, '');
  if (s.includes(';')) return false;
  if (!/^(select|with)\b/i.test(s)) return false;
  return !/\b(insert|update|delete|drop|alter|create|truncate|grant|merge|attach|pragma)\b/i.test(
    s,
  );
}

/** Infers column types from result metadata or the first row. */
export function columnTypesFromResult(
  rows: readonly Record<string, unknown>[],
  meta?: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = { ...meta };
  for (const [k, v] of Object.entries(rows[0] ?? {}))
    out[k] ??= v instanceof Date ? 'date' : typeof v;
  return out;
}

/** Runs the (possibly edited) SQL through the adapter only when read-only. */
export async function aiQueryGrid(
  sql: string,
  adapter: {
    runQuery(
      sql: string,
    ): Promise<{
      rows: Record<string, unknown>[];
      meta?: Record<string, string>;
    }>;
  },
): Promise<
  | { ok: true; rows: Record<string, unknown>[]; types: Record<string, string> }
  | { ok: false; error: string }
> {
  if (!isReadOnlySql(sql))
    return { ok: false, error: 'only read-only queries run' };
  const r = await adapter.runQuery(sql);
  return {
    ok: true,
    rows: r.rows,
    types: columnTypesFromResult(r.rows, r.meta),
  };
}
