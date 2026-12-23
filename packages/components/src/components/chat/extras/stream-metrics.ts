export interface StreamMetrics {
  timeToFirstTokenMs: number | null;
  tokens: number;
  tokensPerSecond: number | null;
  durationMs: number;
}


/** Records timing of one stream. Pass `now` in tests. */
export function createStreamMetrics(now: () => number = () => performance.now()) {
  const startedAt = now();
  let first: number | null = null;
  let tokens = 0;
  return {
    token(count = 1) {
      if (first === null) first = now();
      tokens += count;
    },
    snapshot(): StreamMetrics {
      const end = now();
      const generating = first === null ? 0 : end - first;
      return {
        timeToFirstTokenMs: first === null ? null : first - startedAt,
        tokens,
        tokensPerSecond: generating > 0 ? (tokens * 1000) / generating : null,
        durationMs: end - startedAt,
      };
    },
  };
}
