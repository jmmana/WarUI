export interface PaletteState {
  query: string;
  page: readonly string[];
  highlight: number;
  scrollTop: number;
}

export interface PreserveStateOptions {
  query?: boolean;
  page?: boolean;
  highlight?: boolean;
  scroll?: boolean;
  /** Milliseconds a closed palette keeps its state. 0 or undefined never expires. */
  timeout?: number;
}

export interface PaletteStateOptions {
  /** true preserves everything, false preserves nothing. Defaults to false. */
  preserveState?: boolean | PreserveStateOptions;
  /** Resets everything on close, overriding preserveState. */
  resetOnClose?: boolean;
  now?: () => number;
}

/** Clamps a highlight index to the result list. Returns -1 when there are no results. */
export function clampHighlight(highlight: number, resultCount: number): number {
  if (resultCount <= 0) return -1;
  return Math.min(Math.max(highlight, 0), resultCount - 1);
}

function emptyState(): PaletteState {
  return { query: '', page: [], highlight: 0, scrollTop: 0 };
}

/**
 * Decides which parts of the palette state survive a close. Call capture() when
 * the palette closes and restore() when it opens. The timeout is only checked
 * at reopen, so it never affects a palette that is open.
 */
export class PaletteStateStore {
  preserveState: boolean | PreserveStateOptions;
  resetOnClose: boolean;
  private readonly now: () => number;
  private saved?: Partial<PaletteState>;
  private closedAt = 0;

  constructor(options: PaletteStateOptions = {}) {
    this.preserveState = options.preserveState ?? false;
    this.resetOnClose = options.resetOnClose ?? false;
    this.now = options.now ?? (() => Date.now());
  }

  /** Stores the preserved parts of the state. Call when the palette closes. */
  capture(state: PaletteState): void {
    this.saved = undefined;
    if (this.resetOnClose) return;
    const flags = this.flags();
    const saved: Partial<PaletteState> = {};
    if (flags.query) saved.query = state.query;
    if (flags.page) saved.page = [...state.page];
    if (flags.highlight) saved.highlight = state.highlight;
    if (flags.scroll) saved.scrollTop = state.scrollTop;
    if (Object.keys(saved).length === 0) return;
    this.saved = saved;
    this.closedAt = this.now();
  }

  /**
   * Returns the state to show on open. Parts that were not preserved, or all
   * parts after the timeout, are reset. The highlight is clamped to the result
   * count, which may be computed from the restored state.
   */
  restore(resultCount: number | ((state: PaletteState) => number)): PaletteState {
    const saved = this.saved;
    this.saved = undefined;
    const timeout = this.flags().timeout;
    const expired =
      timeout !== undefined &&
      timeout > 0 &&
      this.now() - this.closedAt > timeout;
    const state: PaletteState = {
      ...emptyState(),
      ...(saved && !expired ? saved : {}),
    };
    state.page = [...state.page];
    const count =
      typeof resultCount === 'function' ? resultCount(state) : resultCount;
    state.highlight = clampHighlight(state.highlight, count);
    return state;
  }

  /** Clears all saved state immediately. */
  reset(): void {
    this.saved = undefined;
    this.closedAt = 0;
  }

  private flags(): PreserveStateOptions {
    const value = this.preserveState;
    if (value === true)
      return { query: true, page: true, highlight: true, scroll: true };
    return value === false ? {} : value;
  }
}