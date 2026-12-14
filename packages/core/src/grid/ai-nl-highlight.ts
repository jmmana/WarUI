export interface WarGridNlQuery {
  readonly field: string;
  readonly op: 'eq' | 'gt' | 'lt' | 'contains';
  readonly value: string | number;
}

/** Runs an editable generated query locally and returns the matching row ids. */
export function runNlQuery(
  rows: readonly Record<string, unknown>[],
  query: WarGridNlQuery,
  idField = 'id',
): string[] {
  const hit = (v: unknown) => {
    if (query.op === 'contains')
      return `${v as string}`
        .toLowerCase()
        .includes(`${query.value}`.toLowerCase());
    if (query.op === 'eq') return `${v as string}` === `${query.value}`;
    const n = Number(v);
    return query.op === 'gt'
      ? n > Number(query.value)
      : n < Number(query.value);
  };
  return rows
    .filter((r) => hit(r[query.field]))
    .map((r) => `${r[idField] as string}`);
}

/** Schema-only payload for local mode: names and types, no values. */
export function schemaOnlyPayload(
  rows: readonly Record<string, unknown>[],
): { field: string; type: string }[] {
  const first = rows[0] ?? {};
  return Object.keys(first).map((field) => ({
    field,
    type: typeof first[field],
  }));
}
