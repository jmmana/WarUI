/** Normalizes a formula to a relative template so equal templates share one cached AST. */
export function formulaTemplateKey(
  formula: string,
  row: number,
  col: number,
): string {
  const toNum = (c: string) =>
    [...c].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
  return formula.replace(
    /([A-Z]{1,3})(\d+)/g,
    (_m, c: string, r: string) => `R[${Number(r) - row}]C[${toNum(c) - col}]`,
  );
}

/** Recalculates in chunks, yielding between them, with cancellation and progress. */
export async function recalcInChunks<T>(
  items: readonly T[],
  evaluate: (item: T) => void,
  options: {
    chunkSize?: number;
    yieldFn?: () => Promise<void>;
    cancelled?: () => boolean;
    onProgress?: (done: number, total: number) => void;
  } = {},
): Promise<{ done: number; cancelled: boolean }> {
  const size = options.chunkSize ?? 5000;
  const yieldFn =
    options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));
  let done = 0;
  for (let i = 0; i < items.length; i += size) {
    if (options.cancelled?.()) return { done, cancelled: true };
    for (const item of items.slice(i, i + size)) evaluate(item);
    done = Math.min(items.length, i + size);
    options.onProgress?.(done, items.length);
    await yieldFn();
  }
  return { done, cancelled: false };
}
