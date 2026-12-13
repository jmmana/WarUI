/** Splits generation into chunks and yields between them so no chunk blocks too long. */
export async function generateChunked<T>(
  total: number,
  make: (index: number) => T,
  options: {
    chunkSize?: number;
    yieldFn?: () => Promise<void>;
    cancelled?: () => boolean;
  } = {},
): Promise<{ rows: T[]; chunks: number; cancelled: boolean }> {
  const size = options.chunkSize ?? 50_000;
  const yieldFn =
    options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));
  const rows: T[] = [];
  let chunks = 0;
  for (let start = 0; start < total; start += size) {
    if (options.cancelled?.()) return { rows, chunks, cancelled: true };
    for (let i = start; i < Math.min(total, start + size); i++)
      rows.push(make(i));
    chunks++;
    await yieldFn();
  }
  return { rows, chunks, cancelled: false };
}

/** Rendered row count is bounded by viewport plus overscan. */
export function renderedRowBound(
  viewportRows: number,
  overscan: number,
): number {
  return viewportRows + overscan * 2;
}

/** Runs an operation with a timeout, marking the result timed-out instead of hanging. */
export async function runWithTimeout<T>(
  op: () => Promise<T>,
  timeoutMs = 30_000,
): Promise<{ status: 'ok'; value: T } | { status: 'timed-out' }> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<{ status: 'timed-out' }>((r) => {
    timer = setTimeout(() => r({ status: 'timed-out' }), timeoutMs);
  });
  try {
    return await Promise.race([
      op().then((value) => ({ status: 'ok' as const, value })),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}
