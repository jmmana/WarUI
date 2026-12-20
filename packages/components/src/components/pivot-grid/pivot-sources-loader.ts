import type { WarPivotGridRecord } from './pivot-schema.js';

// ------------------------------------------------------------ async loader

export type PivotLoadEnd = 'success' | 'error' | 'aborted' | 'superseded';


export interface PivotLoaderHooks {
  load(
    signal: AbortSignal,
    params: unknown,
  ): Promise<readonly WarPivotGridRecord[]>;
  onStart?(params: unknown): void;
  onLoaded(records: readonly WarPivotGridRecord[], params: unknown): void;
  onError?(error: unknown): void;
  onEnd?(reason: PivotLoadEnd): void;
}


/** Runs async loads. Only the most recent call can apply its result. */
export class PivotLoader {
  private controller: AbortController | undefined;
  private seq = 0;
  private last: unknown;
  loading = false;

  constructor(private readonly hooks: PivotLoaderHooks) {}

  async load(params?: unknown): Promise<void> {
    this.last = params;
    this.controller?.abort();
    if (this.loading) this.hooks.onEnd?.('superseded');
    const id = ++this.seq;
    const controller = (this.controller = new AbortController());
    this.loading = true;
    this.hooks.onStart?.(params);
    try {
      const records = await this.hooks.load(controller.signal, params);
      if (id !== this.seq) return;
      if (controller.signal.aborted) return this.end('aborted');
      this.hooks.onLoaded(records, params);
      this.end('success');
    } catch (error) {
      if (id !== this.seq) return;
      if (controller.signal.aborted || (error as Error)?.name === 'AbortError')
        return this.end('aborted');
      this.hooks.onError?.(error);
      this.end('error');
    }
  }

  private end(reason: PivotLoadEnd): void {
    this.loading = false;
    this.controller = undefined;
    this.hooks.onEnd?.(reason);
  }

  /** Loads again with the parameters of the last call. */
  reload(): Promise<void> {
    return this.load(this.last);
  }

  cancel(): void {
    if (!this.loading) return;
    this.seq += 1;
    this.controller?.abort();
    this.end('aborted');
  }
}
