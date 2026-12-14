export const gridContentSlotNames = [
  'toolbar',
  'empty',
  'loading',
  'error',
  'footer-start',
  'footer-end',
] as const;
export type GridContentSlotName = (typeof gridContentSlotNames)[number];
export type GridNamedOverlay = 'empty' | 'loading' | 'error' | 'none';

export const gridSlotFallbacks: Readonly<Record<GridContentSlotName, string>> =
  {
    toolbar: '',
    empty: 'No rows to show',
    loading: 'Loading...',
    error: 'Something went wrong',
    'footer-start': '',
    'footer-end': '',
  };

/** Only one of empty, loading or error is visible; error beats loading beats empty. */
export function gridVisibleOverlay(state: {
  error?: boolean;
  loading?: boolean;
  rows: number;
}): GridNamedOverlay {
  if (state.error) return 'error';
  if (state.loading) return 'loading';
  return state.rows === 0 ? 'empty' : 'none';
}

/** Slot content with default fallback when nothing is slotted. */
export function gridSlotContent(
  name: GridContentSlotName,
  slotted: Partial<Record<GridContentSlotName, string>>,
): string {
  return slotted[name] ?? gridSlotFallbacks[name];
}

/** showOverlay() forces an overlay; hide with 'none'. */
export class GridOverlayController {
  private forced: GridNamedOverlay | undefined;
  showOverlay(kind: GridNamedOverlay): void {
    this.forced = kind;
  }
  current(state: {
    error?: boolean;
    loading?: boolean;
    rows: number;
  }): GridNamedOverlay {
    return this.forced ?? gridVisibleOverlay(state);
  }
}
