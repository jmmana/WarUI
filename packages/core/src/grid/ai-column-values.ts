export interface WarGridAiColumnConfig {
  readonly prompt: string;
  readonly fields: readonly string[];
  readonly batchSize?: number;
}

/** Builds batched payloads containing only the configured fields of the requested rows. */
export function buildAiColumnBatches(
  rows: readonly Record<string, unknown>[],
  config: WarGridAiColumnConfig,
  idField = 'id',
): { prompt: string; rows: Record<string, unknown>[] }[] {
  const size = Math.max(1, config.batchSize ?? 20);
  const slim = rows.map((r) => {
    const o: Record<string, unknown> = { [idField]: r[idField] };
    for (const f of config.fields) o[f] = r[f];
    return o;
  });
  const out: { prompt: string; rows: Record<string, unknown>[] }[] = [];
  for (let i = 0; i < slim.length; i += size)
    out.push({ prompt: config.prompt, rows: slim.slice(i, i + size) });
  return out;
}

/** Generates column values batch by batch; stops when the signal aborts. */
export async function generateAiColumn(
  batches: readonly { rows: Record<string, unknown>[] }[],
  adapter: (rows: Record<string, unknown>[]) => Promise<Record<string, string>>,
  signal?: { aborted: boolean },
  idField = 'id',
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const b of batches) {
    if (signal?.aborted) break;
    Object.assign(out, await adapter(b.rows));
  }
  void idField;
  return out;
}
