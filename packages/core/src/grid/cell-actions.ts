export interface WarGridCellAction {
  readonly id: string;
  readonly label: string;
  readonly visible?: (row: Record<string, unknown>) => boolean;
  readonly exportable?: boolean;
}

/** Resolves inline row actions: visible ones inline up to maxInline, the rest in an overflow menu. */
export function resolveGridCellActions(
  actions: readonly WarGridCellAction[],
  row: Record<string, unknown>,
  maxInline = 2,
) {
  const visible = actions.filter((a) => a.visible?.(row) ?? true);
  return {
    inline: visible.slice(0, maxInline).map((a) => a.id),
    overflow: visible.slice(maxInline).map((a) => a.id),
  };
}

/** Actions never export unless a column opts in with exportable. */
export const gridActionsExport = (
  actions: readonly WarGridCellAction[],
): string =>
  actions
    .filter((a) => a.exportable)
    .map((a) => a.label)
    .join(', ');
