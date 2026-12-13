/** Chunked, cancellable filter evaluation (the same contract a worker implements). */
export function createGridFilterEvaluation<T>(
  rows: readonly T[],
  test: (row: T) => boolean,
  chunkSize = 1000,
) {
  let cancelled = false;
  return {
    cancelFilterEvaluation() {
      cancelled = true;
    },
    async run(
      onProgress?: (done: number, total: number) => void,
    ): Promise<T[] | undefined> {
      const out: T[] = [];
      for (let i = 0; i < rows.length; i += chunkSize) {
        if (cancelled) return undefined;
        for (const r of rows.slice(i, i + chunkSize)) if (test(r)) out.push(r);
        onProgress?.(Math.min(rows.length, i + chunkSize), rows.length);
        await Promise.resolve();
      }
      return cancelled ? undefined : out;
    },
  };
}
