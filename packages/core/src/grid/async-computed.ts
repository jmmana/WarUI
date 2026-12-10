export type AsyncComputedState<TValue> =
  | { readonly status: 'pending' }
  | { readonly status: 'ready'; readonly value: TValue }
  | { readonly status: 'failed'; readonly error: string }
  | { readonly status: 'review'; readonly value: TValue };

export interface AsyncComputedOptions<TInput, TValue> {
  readonly load: (input: TInput, signal: AbortSignal) => Promise<TValue>;
  /** Simultaneous lookups. Defaults to 4. */
  readonly maxConcurrent?: number;
  /** Results wait for approval before they count as the cell value. */
  readonly review?: boolean;
}

export interface AsyncComputed<TInput, TValue> {
  /** Starts or replaces the lookup of a cell. An earlier lookup of the same cell is aborted. */
  request(cellKey: string, input: TInput): Promise<void>;
  retry(cellKey: string): Promise<void>;
  approve(cellKey: string): boolean;
  remove(cellKey: string): void;
  state(cellKey: string): AsyncComputedState<TValue> | undefined;
  /** Stored value: only ready and approved results. */
  value(cellKey: string): TValue | undefined;
  running(): number;
}

export function createAsyncComputed<TInput, TValue>(
  options: AsyncComputedOptions<TInput, TValue>,
): AsyncComputed<TInput, TValue> {
  const limit = Math.max(1, options.maxConcurrent ?? 4);
  const states = new Map<string, AsyncComputedState<TValue>>();
  const inputs = new Map<string, TInput>();
  const controllers = new Map<string, AbortController>();
  const waiting: (() => void)[] = [];
  let active = 0;

  const acquire = () =>
    new Promise<void>((resolve) => {
      if (active < limit) {
        active++;
        resolve();
      } else
        waiting.push(() => {
          active++;
          resolve();
        });
    });
  const release = () => {
    active--;
    waiting.shift()?.();
  };

  const run = async (cellKey: string, input: TInput) => {
    controllers.get(cellKey)?.abort();
    const controller = new AbortController();
    controllers.set(cellKey, controller);
    inputs.set(cellKey, input);
    states.set(cellKey, { status: 'pending' });
    await acquire();
    try {
      if (controller.signal.aborted) return;
      const value = await options.load(input, controller.signal);
      if (controller.signal.aborted || controllers.get(cellKey) !== controller)
        return;
      states.set(
        cellKey,
        options.review
          ? { status: 'review', value }
          : { status: 'ready', value },
      );
    } catch (error) {
      if (controller.signal.aborted || controllers.get(cellKey) !== controller)
        return;
      states.set(cellKey, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Lookup failed',
      });
    } finally {
      release();
    }
  };

  return {
    request: run,
    async retry(cellKey) {
      if (states.get(cellKey)?.status !== 'failed' || !inputs.has(cellKey))
        return;
      await run(cellKey, inputs.get(cellKey)!);
    },
    approve(cellKey) {
      const s = states.get(cellKey);
      if (s?.status !== 'review') return false;
      states.set(cellKey, { status: 'ready', value: s.value });
      return true;
    },
    remove(cellKey) {
      controllers.get(cellKey)?.abort();
      controllers.delete(cellKey);
      states.delete(cellKey);
      inputs.delete(cellKey);
    },
    state: (k) => states.get(k),
    value(k) {
      const s = states.get(k);
      return s?.status === 'ready' ? s.value : undefined;
    },
    running: () => active,
  };
}
