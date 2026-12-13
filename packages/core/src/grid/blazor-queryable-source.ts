export interface GridQueryableDescriptor {
  readonly sort: readonly { field: string; direction: 'asc' | 'desc' }[];
  readonly filters: readonly { field: string; op: string; value: unknown }[];
  readonly skip: number;
  readonly take: number;
}

export interface GridQueryTranslator {
  readonly supportedOps: readonly string[];
}

/** Composes sort, filter and paging into a single query description; untranslatable filters raise a documented error. */
export function gridComposeQuery(
  desc: GridQueryableDescriptor,
  translator: GridQueryTranslator,
  onQueryBuilding: (parts: string[]) => void = () => undefined,
): string {
  const parts: string[] = [];
  for (const f of desc.filters) {
    if (!translator.supportedOps.includes(f.op))
      throw new Error(
        `GRID_QUERY_UNTRANSLATABLE: operator "${f.op}" on "${f.field}" cannot be translated to the data source`,
      );
    parts.push(`where ${f.field} ${f.op} ${JSON.stringify(f.value)}`);
  }
  if (desc.sort.length)
    parts.push(
      'orderby ' + desc.sort.map((s) => `${s.field} ${s.direction}`).join(', '),
    );
  parts.push(`skip ${desc.skip} take ${desc.take}`);
  onQueryBuilding(parts);
  return parts.join(' ');
}

/** Superseded requests are cancelled. */
export class GridQueryRunner {
  private seq = 0;
  cancelled = 0;

  async run<T>(
    execute: (signal: { cancelled: boolean }) => Promise<T>,
  ): Promise<{ result?: T; cancelled: boolean }> {
    const id = ++this.seq;
    const signal = { cancelled: false };
    const pending = execute(signal);
    const result = await pending;
    if (id !== this.seq) {
      signal.cancelled = true;
      this.cancelled += 1;
      return { cancelled: true };
    }
    return { result, cancelled: false };
  }
}
