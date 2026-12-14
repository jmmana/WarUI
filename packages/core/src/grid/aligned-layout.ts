export interface WarGridAlignedLayout {
  readonly widths: Readonly<Record<string, number>>;
  readonly order: readonly string[];
  readonly hidden: readonly string[];
  readonly pinned: Readonly<Record<string, 'left' | 'right'>>;
  readonly scrollLeft: number;
}

export interface WarGridAlignedOptions {
  readonly direction?: 'both' | 'from' | 'to';
  readonly syncScroll?: boolean;
}

export interface WarGridAlignedMember {
  readonly id: string;
  getLayout(): WarGridAlignedLayout;
  setLayout(layout: WarGridAlignedLayout): void;
}

export interface WarGridAlignedGroup {
  /** Announces a layout change made on a member and propagates it. */
  changed(sourceId: string, layout: Partial<WarGridAlignedLayout>): void;
  dispose(): void;
}

/**
 * Aligns grids. The first member is the leader: 'from' follows it only,
 * 'to' pushes follower changes nowhere but the leader, 'both' syncs all.
 */
export function alignGrids(
  members: readonly WarGridAlignedMember[],
  options: WarGridAlignedOptions = {},
): WarGridAlignedGroup {
  const direction = options.direction ?? 'both';
  let busy = false;
  let live = true;
  return {
    changed(sourceId, patch) {
      if (!live || busy) return;
      const leader = members[0];
      const isLeader = leader?.id === sourceId;
      const targets = members.filter((m) => {
        if (m.id === sourceId) return false;
        if (direction === 'both') return true;
        if (direction === 'from') return isLeader;
        return m === leader;
      });
      const { scrollLeft, ...rest } = patch;
      busy = true;
      try {
        for (const t of targets) {
          const cur = t.getLayout();
          t.setLayout({
            ...cur,
            ...rest,
            scrollLeft:
              options.syncScroll && scrollLeft !== undefined
                ? scrollLeft
                : cur.scrollLeft,
          });
        }
      } finally {
        busy = false;
      }
    },
    dispose() {
      live = false;
    },
  };
}
