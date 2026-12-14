export interface WarGridAiCellOptions {
  readonly maxConcurrency?: number;
  readonly timeoutMs?: number;
}

/** AI cell formulas: absent without a provider, $field substitution, caching, stale marking, error values. */
export function createAiCellEngine(
  provider?: (prompt: string) => Promise<string>,
  options: WarGridAiCellOptions = {},
) {
  const cache = new Map<string, string>();
  const stale = new Set<string>();
  let running = 0;
  return {
    available: provider !== undefined,
    expand: (prompt: string, row: Record<string, unknown>) =>
      prompt.replace(/\$(\w+)/g, (_m, f: string) => `${row[f] as string}`),
    markFieldEdited(cellId: string) {
      stale.add(cellId);
    },
    isStale: (cellId: string) => stale.has(cellId),
    async run(cellId: string, prompt: string): Promise<string> {
      if (!provider) return '#NAME?';
      const hit = cache.get(prompt);
      if (hit !== undefined && !stale.has(cellId)) return hit;
      if (running >= (options.maxConcurrency ?? 2)) return '#BUSY!';
      running++;
      try {
        const out = await Promise.race([
          provider(prompt),
          new Promise<never>((_, rej) =>
            setTimeout(
              () => rej(new Error('timeout')),
              options.timeoutMs ?? 10_000,
            ),
          ),
        ]);
        cache.set(prompt, out);
        stale.delete(cellId);
        return out;
      } catch {
        return '#AI_ERROR!';
      } finally {
        running--;
      }
    },
  };
}
