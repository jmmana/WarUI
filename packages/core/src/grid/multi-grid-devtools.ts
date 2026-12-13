export interface WarGridDevtoolsEntry {
  readonly id: string;
  readonly rowCount: number;
  readonly version: string;
}

/** Registry behind the multi-grid devtools panel. */
export function createGridDevtoolsRegistry() {
  const grids = new Map<string, () => WarGridDevtoolsEntry>();
  return {
    registerForDevtools(id: string, read: () => WarGridDevtoolsEntry) {
      grids.set(id, read);
      return () => grids.delete(id);
    },
    snapshot: () =>
      [...grids.values()]
        .map((r) => r())
        .sort((a, b) => a.id.localeCompare(b.id)),
  };
}
