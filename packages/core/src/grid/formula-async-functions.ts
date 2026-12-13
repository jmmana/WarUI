export type WarGridAsyncState = 'pending' | 'ready' | 'error';

/** Async formula function cell: aborts the previous request on change and ignores late results. */
export function createAsyncFormulaCell(
  fn: (input: string, signal: { aborted: boolean }) => Promise<string>,
  options: {
    timeoutMs?: number;
    errorValue?: string;
    onState?: (s: WarGridAsyncState) => void;
  } = {},
) {
  let token = 0;
  let current: { aborted: boolean } | undefined;
  const state = { value: '#PENDING', state: 'ready' as WarGridAsyncState };
  const set = (value: string, s: WarGridAsyncState) => {
    state.value = value;
    state.state = s;
    options.onState?.(s);
  };
  return {
    state,
    async setInput(input: string): Promise<void> {
      if (current) current.aborted = true;
      const mine = ++token;
      current = { aborted: false };
      set('#PENDING', 'pending');
      try {
        const result = await Promise.race([
          fn(input, current),
          new Promise<never>((_, rej) =>
            setTimeout(
              () => rej(new Error('timeout')),
              options.timeoutMs ?? 10_000,
            ),
          ),
        ]);
        if (mine === token) set(result, 'ready');
      } catch {
        if (mine === token) set(options.errorValue ?? '#SERVICE!', 'error');
      }
    },
  };
}
