/** Splits `count` work items into chunks and reports progress; aborts on the signal. */
export async function handleChunks(
  count: number,
  chunk: number,
  signal: AbortSignal | undefined,
  onProgress: (fraction: number) => void,
  step: (from: number, to: number) => void,
): Promise<void> {
  const size = Math.max(1, chunk);
  onProgress(0);
  for (let i = 0; i < count; i += size) {
    if (signal?.aborted) throw new DOMException('Export aborted', 'AbortError');
    step(i, Math.min(count, i + size));
    onProgress(Math.min(1, (i + size) / Math.max(1, count)));
    await new Promise((r) => setTimeout(r, 0));
  }
  if (signal?.aborted) throw new DOMException('Export aborted', 'AbortError');
  onProgress(1);
}
