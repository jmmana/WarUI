import type { KanbanLayoutState, KanbanPinSide } from './kanban-types.js';

const sides: readonly unknown[] = ['start', 'end', 'none'];
const densities: readonly unknown[] = ['compact', 'comfortable', 'spacious'];

/** Returns the entries of a stored map whose value passes the check. */
function getValidEntries<T>(
  map: unknown,
  isValid: (value: unknown) => boolean,
): Record<string, T> {
  return Object.fromEntries(
    Object.entries((map ?? {}) as Record<string, T>).filter(([, value]) =>
      isValid(value),
    ),
  );
}

/** Reads a layout from storage without its invalid values; undefined, with a warning, when unusable. */
export function parseLayoutState(
  value: unknown,
  version: number,
): KanbanLayoutState | undefined {
  try {
    const state = (
      typeof value === 'string' ? JSON.parse(value) : value
    ) as KanbanLayoutState | null;
    if (state?.version === version) return getValidState(state);
    console.warn('WarKanban: unknown layout state version', state?.version);
  } catch (error) {
    console.warn('WarKanban: layout state is not valid JSON', error);
  }
  return undefined;
}

/** Returns a stored layout without its invalid values. */
function getValidState(state: KanbanLayoutState): KanbanLayoutState {
  const { version, collapsed, density, scrollLeft } = state;
  return {
    version,
    widths: getValidEntries<number>(
      state.widths,
      (width) => Number.isFinite(width) && (width as number) > 0,
    ),
    pinned: getValidEntries<KanbanPinSide>(state.pinned, (side) =>
      sides.includes(side),
    ),
    collapsed: Array.isArray(collapsed)
      ? collapsed.filter((id) => typeof id === 'string')
      : [],
    ...(densities.includes(density) ? { density } : {}),
    ...(Number.isFinite(scrollLeft) ? { scrollLeft: scrollLeft! } : {}),
  };
}
