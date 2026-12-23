/** A part of `<war-grid>` that downloads the first time something needs it. */
export function createLazyPart<T>(load: () => Promise<T>) {
  let loaded: T | undefined;
  return {
    /** Gives the part up front, so nothing waits (`full.ts`). */
    provide(part: T): void {
      loaded = part;
    },
    /**
     * Runs at once when the part is here. Otherwise it runs when the part
     * arrives, if `isWanted` still holds. A failed download is reported and the
     * next use tries again.
     */
    use(run: (part: T) => void, isWanted: () => boolean, fail: (error: unknown) => void): void {
      if (loaded) return run(loaded);
      void load()
        .then((part) => {
          loaded = part;
          if (isWanted()) run(part);
        })
        .catch(fail);
    },
  };
}
