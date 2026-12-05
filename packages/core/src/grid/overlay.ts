import type { GridApi } from './create-grid.js';

export type OverlayType = 'none' | 'noRows' | 'noMatch' | 'loading' | 'error';

export interface OverlayChanged {
  readonly type: OverlayType;
  readonly previous: OverlayType;
}

export type LoadingOverlayMode = 'replace' | 'dim';

export interface OverlayOptions {
  /** Initial loading flag. Shown immediately. */
  readonly loading?: boolean;
  readonly overlayLoadingText?: string;
  /** 'replace' hides rows, 'dim' keeps them visible but inert. Defaults to 'replace'. */
  readonly loadingOverlayMode?: LoadingOverlayMode;
  /** Delay in ms before setLoading(true) shows the overlay. Defaults to 150. */
  readonly loadingDelayMs?: number;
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
  /** Declarative loading flag equivalent. Showing is delayed by loadingDelayMs, hiding is immediate. */
  setLoading(loading: boolean): void;
  /** Requested loading flag, including a pending delayed show. */
  isLoading(): boolean;
  /** True while the grid should be aria-busy. */
  isBusy(): boolean;
  getLoadingOverlayMode(): LoadingOverlayMode;
  setLoadingOverlayMode(mode: LoadingOverlayMode): void;
  setOverlayLoadingText(text: string): void;
  /** True when rows stay visible but must not be interacted with or edited. */
  isInert(): boolean;
  /** Returns the reason an edit is blocked, once per loading period, otherwise undefined. */
  notifyEditBlocked(): string | undefined;
  setOverlayNoRowsText(text: string): void;
  setOverlayNoMatchText(text: string): void;
  setSuppressNoRowsOverlay(suppress: boolean): void;
  /** Notifies after every overlay type change. */
  onChange(listener: (event: OverlayChanged) => void): () => void;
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
  let loadingText = options.overlayLoadingText ?? 'Loading…';
  let mode: LoadingOverlayMode = options.loadingOverlayMode ?? 'replace';
  const delay = options.loadingDelayMs ?? 150;
  let requested = options.loading === true;
  let shown = requested;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let announced = false;
  let forced: 'show' | 'hide' | undefined;
  let current: OverlayType = 'none';
  let disposed = false;
  const listeners = new Set<(event: OverlayChanged) => void>();

  const compute = (): OverlayType => {
    if (forced === 'hide') return 'none';
    const data = api.getDataState();
    if (data.error !== undefined) return 'error';
    if (data.loading || shown) return 'loading';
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
    if (next !== 'loading') announced = false;
    options.onOverlayChanged?.({ type: next, previous });
    for (const listener of [...listeners]) listener({ type: next, previous });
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
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    for (const release of releases) release();
    listeners.clear();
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
          return loadingText;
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
    setLoading(loading) {
      if (disposed) return;
      requested = loading;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      if (!loading) {
        shown = false;
        update();
      } else if (shown) {
        update();
      } else if (delay <= 0) {
        shown = true;
        update();
      } else {
        timer = setTimeout(() => {
          timer = undefined;
          shown = true;
          update();
        }, delay);
      }
    },
    isLoading: () => requested,
    isBusy: () => current === 'loading',
    getLoadingOverlayMode: () => mode,
    setLoadingOverlayMode(value) {
      mode = value;
    },
    setOverlayLoadingText(text) {
      loadingText = text;
    },
    isInert: () => current === 'loading' && mode === 'dim',
    notifyEditBlocked() {
      if (current !== 'loading' || mode !== 'dim' || announced)
        return undefined;
      announced = true;
      return 'Editing is unavailable while data is loading';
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
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose,
  };
}
