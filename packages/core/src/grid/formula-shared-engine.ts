/** Shared engine registry: grids with ids reference each other and broken links raise an event. */
export function createSharedFormulaEngine() {
  const grids = new Map<string, Record<string, unknown>>();
  const listeners: ((e: {
    type: 'externalReferenceBroken';
    gridId: string;
    ref: string;
  }) => void)[] = [];
  return {
    register(gridId: string, cells: Record<string, unknown>) {
      grids.set(gridId, cells);
    },
    unregister(gridId: string) {
      grids.delete(gridId);
    },
    /** Reference syntax: [gridId]A1 */
    read(ref: string): unknown {
      const m = /^\[([^\]]+)\](.+)$/.exec(ref);
      if (!m) return '#REF!';
      const cells = grids.get(m[1] ?? '');
      if (!cells || !(m[2] ?? '' in cells)) {
        listeners.forEach((l) =>
          l({ type: 'externalReferenceBroken', gridId: m[1] ?? '', ref }),
        );
        return '#REF!';
      }
      return cells[m[2] ?? ''];
    },
    on(
      l: (e: {
        type: 'externalReferenceBroken';
        gridId: string;
        ref: string;
      }) => void,
    ) {
      listeners.push(l);
    },
  };
}
