export interface WarGridKanbanOptions {
  readonly columnField: string;
  readonly columns: readonly string[];
  readonly wipLimits?: Readonly<Record<string, number>>;
  readonly canMove?: (
    card: Record<string, unknown>,
    from: string,
    to: string,
  ) => boolean;
}

/** Kanban over grid records: cards group by a field, WIP limits and canMove gate drops. */
export function createGridKanban<T extends Record<string, unknown>>(
  rows: T[],
  options: WarGridKanbanOptions,
) {
  const lane = (c: string) => rows.filter((r) => r[options.columnField] === c);
  return {
    getBoard: () =>
      options.columns.map((c) => ({
        column: c,
        cards: lane(c),
        overLimit:
          options.wipLimits?.[c] !== undefined &&
          lane(c).length > options.wipLimits[c],
      })),
    moveCard(index: number, to: string): { ok: boolean; reason?: string } {
      const card = rows[index];
      if (!card) return { ok: false, reason: 'Unknown card' };
      const from = String(card[options.columnField]);
      if (options.canMove && !options.canMove(card, from, to))
        return { ok: false, reason: 'Move not allowed' };
      const limit = options.wipLimits?.[to];
      if (limit !== undefined && from !== to && lane(to).length >= limit)
        return { ok: false, reason: `WIP limit ${limit} reached` };
      (card as Record<string, unknown>)[options.columnField] = to;
      return { ok: true };
    },
  };
}
