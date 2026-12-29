/** Two layouts compared by place, size and lock flags. */
import type { DashboardItem } from './dashboard-layout-types.js';

export interface DashboardPanelChange {
  id: string;
  kind: 'added' | 'removed' | 'changed';
  previous?: DashboardItem;
  next?: DashboardItem;
}

/** A flag left out and one that says the default are the same panel. */
export const FLAG_DEFAULTS = {
  locked: false,
  static: false,
  draggable: true,
  resizable: true,
} as const;

const getKey = (panel: DashboardItem) =>
  JSON.stringify([
    panel.x,
    panel.y,
    panel.w,
    panel.h,
    ...Object.entries(FLAG_DEFAULTS).map(
      ([flag, value]) => panel[flag as keyof typeof FLAG_DEFAULTS] ?? value,
    ),
  ]);

/** The panels that differ between `before` and `after`. */
export function computePanelChanges(
  before: readonly DashboardItem[],
  after: readonly DashboardItem[],
): DashboardPanelChange[] {
  const old = new Map(before.map((panel) => [panel.id, panel]));
  const kept = new Set(after.map((panel) => panel.id));
  return [
    ...after.flatMap((next): DashboardPanelChange[] => {
      const previous = old.get(next.id);
      if (!previous) return [{ id: next.id, kind: 'added', next }];
      return getKey(previous) === getKey(next)
        ? []
        : [{ id: next.id, kind: 'changed', previous, next }];
    }),
    ...before
      .filter((panel) => !kept.has(panel.id))
      .map((previous): DashboardPanelChange => {
        return { id: previous.id, kind: 'removed', previous };
      }),
  ];
}
