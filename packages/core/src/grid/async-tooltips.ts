/** Async tooltip loader with delay-agnostic caching, de-duplication and error reporting. */
export function createGridTooltipLoader(
  provider: (key: string) => Promise<string>,
  onTooltipError?: (key: string, error: unknown) => void,
) {
  const cache = new Map<string, Promise<string | undefined>>();
  return {
    load(key: string): Promise<string | undefined> {
      let p = cache.get(key);
      if (!p) {
        p = provider(key).catch((e: unknown) => {
          cache.delete(key);
          onTooltipError?.(key, e);
          return undefined;
        });
        cache.set(key, p);
      }
      return p;
    },
    clear: () => cache.clear(),
  };
}
