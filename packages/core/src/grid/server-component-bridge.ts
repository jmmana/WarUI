export interface GridServerQuery {
  readonly sort?: { field: string; dir: 'asc' | 'desc' }[];
  readonly groupBy?: string[];
  readonly filter?: Record<string, string>;
  readonly page: number;
}

export interface GridServerModel<R> {
  readonly rows: R[];
  readonly query: GridServerQuery;
}

/** Renders the initial model to static markup before hydration. */
export function gridServerRenderRows(
  model: GridServerModel<{ id: string; name: string }>,
): string {
  return model.rows
    .map((r) => `<tr data-key="${r.id}"><td>${r.name}</td></tr>`)
    .join('');
}

/** Client controller: sends descriptors to the server action; stale responses are dropped. */
export class GridServerController<R> {
  model: GridServerModel<R>;
  private seq = 0;
  readonly sent: GridServerQuery[] = [];
  constructor(
    initialModel: GridServerModel<R>,
    private readonly queryAction: (
      q: GridServerQuery,
    ) => Promise<GridServerModel<R>>,
    private readonly onQueryError: (e: unknown) => void = () => undefined,
  ) {
    this.model = initialModel;
  }
  async query(patch: Partial<GridServerQuery>): Promise<void> {
    const q = { ...this.model.query, ...patch };
    const mine = ++this.seq;
    this.sent.push(q);
    try {
      const res = await this.queryAction(q);
      if (mine === this.seq) this.model = res;
    } catch (e) {
      this.onQueryError(e);
    }
  }
}
