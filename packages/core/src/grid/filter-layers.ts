/** Layered filters: permanent filters always apply, appended layers stack and user filters can be suspended. */
export function createGridFilterLayers<T>(
  permanent: readonly ((row: T) => boolean)[] = [],
) {
  const layers: ((row: T) => boolean)[] = [];
  let user: ((row: T) => boolean) | undefined;
  let suspended = false;
  return {
    appendFilterLayer: (fn: (row: T) => boolean) => void layers.push(fn),
    setUserFilter: (fn: ((row: T) => boolean) | undefined) => {
      user = fn;
    },
    suspendUserFilters: () => {
      suspended = true;
    },
    resumeUserFilters: () => {
      suspended = false;
    },
    apply: (rows: readonly T[]) =>
      rows.filter(
        (r) =>
          permanent.every((f) => f(r)) &&
          layers.every((f) => f(r)) &&
          (suspended || !user || user(r)),
      ),
  };
}
