import type { GridApi } from './create-grid.js';

export type OverlayType = 'none' | 'noRows' | 'noMatch' | 'loading' | 'error';

export interface OverlayChanged {
  readonly type: OverlayType;
  readonly previous: OverlayType;
}

export interface OverlayOptions {
  readonly overlayNoRowsText?: string;
  readonly overlayNoMatchText?: string;
  readonly suppressNoRowsOverlay?: boolean;
  readonly onOverlayChanged?: (event: OverlayChanged) => void;
}

export interface GridOverlay {
  /** Current overlay type by precedence: error, loading, noMatch, noRows. */
  getOverlay(): OverlayType;
  /** Text for the current overlay, or an empty string for none. */
  getOverlayText(): string;
  /** Forces the no-rows overlay until the next state or data change. */
  showNoRowsOverlay(): void;
  /** Hides the overlay until the next state or data change. */
  hideOverlay(): void;
  setOverlayNoRowsText(text: string): void;
  setOverlayNoMatchText(text: string): void;
  setSuppressNoRowsOverlay(suppress: boolean): void;
  dispose(): void;
}

const defaultNoRows = 'No rows to show';
const defaultNoMatch = 'No rows match the current filter';

/** Derives the empty-state overlay from a grid. It never changes grid state. */
export function createOverlay<TRow extends object>(
  api: GridApi<TRow>,
  options: OverlayOptions = {},
): GridOverlay {
  let noRowsText = options.overlayNoRowsText ?? defaultNoRows;
  let noMatchText = options.overlayNoMatchText ?? defaultNoMatch;
  let suppress = options.suppressNoRowsOverlay === true;
  let forced: 'show' | 'hide' | undefined;
  let current: OverlayType = 'none';
  let disposed = false;

  const compute = (): OverlayType => {
    if (forced === 'hide') return 'none';
    const data = api.getDataState();
    if (data.error !== undefined) return 'error';
    if (data.loading) return 'loading';
    if (forced === 'show') return 'noRows';
    if (suppress || api.getRowCount() > 0) return 'none';
    return api.getState().rows.length > 0 ? 'noMatch' : 'noRows';
  };
  const update = (): void => {
    if (disposed || api.isDisposed()) return;
    const next = compute();
    if (next === current) return;
    const previous = current;
    current = next;
    options.onOverlayChanged?.({ type: next, previous });
  };
  const refresh = (): void => {
    forced = undefined;
    update();
  };

  const releases = [
    api.subscribe((state) => state.version, refresh),
    api.on('data:loading', update),
    api.on('data:loaded', update),
    api.on('data:error', update),
  ];
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    for (const release of releases) release();
  };
  api.onDispose(dispose);
  current = compute();

  return {
    getOverlay: () => current,
    getOverlayText() {
      switch (current) {
        case 'noRows':
          return noRowsText;
        case 'noMatch':
          return noMatchText;
        case 'loading':
          return 'Loading…';
        case 'error':
          return 'Failed to load rows';
        default:
          return '';
      }
    },
    showNoRowsOverlay() {
      forced = 'show';
      update();
    },
    hideOverlay() {
      forced = 'hide';
      update();
    },
    setOverlayNoRowsText(text) {
      noRowsText = text;
    },
    setOverlayNoMatchText(text) {
      noMatchText = text;
    },
    setSuppressNoRowsOverlay(value) {
      suppress = value;
      update();
    },
    dispose,
  };
}
