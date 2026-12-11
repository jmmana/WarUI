/** Loads grid tiles for the visible region only; far tiles are cancelled and failed ones can be retried. */
export interface TileRequest {
  row0: number;
  row1: number;
  column0: number;
  column1: number;
  signal: AbortSignal;
}
export type TileLoader = (
  tile: TileRequest,
) => Promise<readonly (readonly (number | null)[])[]>;
export type TileState = 'loading' | 'loaded' | 'failed';

export interface TileEvents {
  loaded(
    tile: TileRequest,
    values: readonly (readonly (number | null)[])[],
  ): void;
  failed(tile: TileRequest, error: unknown): void;
  change(counts: { loading: number; loaded: number; failed: number }): void;
}

export class TileManager {
  readonly states = new Map<string, TileState>();
  private readonly controllers = new Map<string, AbortController>();

  constructor(
    private readonly loader: TileLoader,
    private readonly size: number,
    private readonly extent: { rows: number; columns: number },
    private readonly events: TileEvents,
  ) {}

  private key(tr: number, tc: number): string {
    return `${tr}:${tc}`;
  }

  counts(): { loading: number; loaded: number; failed: number } {
    const counts = { loading: 0, loaded: 0, failed: 0 };
    for (const state of this.states.values()) counts[state]++;
    return counts;
  }

  /** Requests the tiles that touch the range (plus one tile around it) and cancels the others. */
  view(rows: [number, number], columns: [number, number]): void {
    const { size } = this;
    const lastRow = Math.floor((this.extent.rows - 1) / size);
    const lastColumn = Math.floor((this.extent.columns - 1) / size);
    const wanted = new Set<string>();
    const [r0, r1] = [Math.floor(rows[0] / size), Math.floor(rows[1] / size)];
    const [c0, c1] = [
      Math.floor(columns[0] / size),
      Math.floor(columns[1] / size),
    ];
    for (let tr = Math.max(0, r0 - 1); tr <= Math.min(lastRow, r1 + 1); tr++)
      for (
        let tc = Math.max(0, c0 - 1);
        tc <= Math.min(lastColumn, c1 + 1);
        tc++
      )
        wanted.add(this.key(tr, tc));
    for (const [key, controller] of this.controllers)
      if (!wanted.has(key)) {
        controller.abort();
        this.controllers.delete(key);
        this.states.delete(key);
      }
    for (const [key, state] of this.states)
      if (state === 'failed' && !wanted.has(key)) this.states.delete(key);
    for (const key of wanted) if (!this.states.has(key)) this.load(key);
    this.events.change(this.counts());
  }

  /** Tries every failed tile again. */
  retryFailed(): void {
    for (const [key, state] of this.states)
      if (state === 'failed') this.load(key);
    this.events.change(this.counts());
  }

  private load(key: string): void {
    const [tr, tc] = key.split(':').map(Number) as [number, number];
    const { size } = this;
    const tile: TileRequest = {
      row0: tr * size,
      row1: Math.min(this.extent.rows, (tr + 1) * size) - 1,
      column0: tc * size,
      column1: Math.min(this.extent.columns, (tc + 1) * size) - 1,
      signal: undefined as unknown as AbortSignal,
    };
    const controller = new AbortController();
    tile.signal = controller.signal;
    this.controllers.set(key, controller);
    this.states.set(key, 'loading');
    void this.loader(tile).then(
      (values) => {
        if (controller.signal.aborted) return;
        this.states.set(key, 'loaded');
        this.controllers.delete(key);
        this.events.loaded(tile, values);
        this.events.change(this.counts());
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        this.states.set(key, 'failed');
        this.controllers.delete(key);
        this.events.failed(tile, error);
        this.events.change(this.counts());
      },
    );
  }

  /** Cancels everything in flight. */
  destroy(): void {
    for (const controller of this.controllers.values()) controller.abort();
    this.controllers.clear();
    this.states.clear();
  }
}
