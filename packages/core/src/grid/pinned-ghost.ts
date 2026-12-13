export interface GhostRow<T> {
  readonly row: T;
  readonly id: string;
  /** Read-only copy in the scrollable body. */
  readonly ghost: boolean;
}

export interface PinnedGhosts<T> {
  pin(id: string): void;
  unpin(id: string): void;
  /** Rows of the body: the pinned row appears as a disabled copy in its normal place. */
  body(rows: readonly T[]): GhostRow<T>[];
  readonly pinned: () => readonly string[];
  /** Selection is shared between the pinned row and its copy. */
  select(id: string): void;
  isSelected(id: string): boolean;
  /** Jump to the copy. Reports a message when it is filtered out, and the page to switch to. */
  scrollToRowCopy(
    id: string,
    rows: readonly T[],
    pageSize?: number,
  ): {
    found: boolean;
    index: number;
    page: number;
    message?: string;
    highlight?: string;
  };
}

export function createPinnedGhosts<T extends { id: string }>(
  options: { ghost?: boolean } = {},
): PinnedGhosts<T> {
  const ghost = options.ghost ?? true;
  let pinned: string[] = [];
  const selected = new Set<string>();
  return {
    pinned: () => pinned,
    pin(id) {
      if (!pinned.includes(id)) pinned = [...pinned, id];
    },
    unpin(id) {
      pinned = pinned.filter((p) => p !== id);
    },
    body: (rows) =>
      rows
        .filter((r) => ghost || !pinned.includes(r.id))
        .map((r) => ({ row: r, id: r.id, ghost: pinned.includes(r.id) })),
    select(id) {
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
    },
    isSelected: (id) => selected.has(id),
    scrollToRowCopy(id, rows, pageSize) {
      const index = rows.findIndex((r) => r.id === id);
      if (!ghost || index < 0)
        return {
          found: false,
          index: -1,
          page: 0,
          message: 'The row is not in the current view.',
        };
      return {
        found: true,
        index,
        page: pageSize ? Math.floor(index / pageSize) : 0,
        highlight: id,
      };
    },
  };
}
