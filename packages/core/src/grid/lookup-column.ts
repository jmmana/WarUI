/** Foreign-key lookup column: resolves keys to labels with a cache and batches misses. */
export function createGridLookup(
  source: (keys: readonly string[]) => Promise<Record<string, string>>,
) {
  const cache = new Map<string, string>();
  return {
    labelFor: (key: string) => cache.get(key),
    async resolve(keys: readonly string[]): Promise<void> {
      const missing = [...new Set(keys)].filter((k) => !cache.has(k));
      if (!missing.length) return;
      const found = await source(missing);
      for (const k of missing) cache.set(k, found[k] ?? `#${k}`);
    },
  };
}
