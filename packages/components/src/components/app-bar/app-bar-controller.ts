export interface WarAppBarControllerOptions {
  /** Width in pixels of each navigation item, in priority order. */
  itemWidths: readonly number[];
  /** Space between items. */
  gap?: number;
  /** Width of the "More" trigger shown when something overflows. */
  overflowWidth?: number;
  /** Scroll distance after which the bar counts as scrolled. */
  scrollThreshold?: number;
  /** Scroll distance after which scrolling down hides the bar. */
  hideThreshold?: number;
  /** Id of the search results list, for `aria-controls`. */
  resultsId?: string;
}

export interface WarAppBarControllerState {
  containerWidth: number;
  /** Indices of the items shown inline. */
  visible: number[];
  /** Indices of the items moved into "More". */
  overflow: number[];
  overflowOpen: boolean;
  scrollY: number;
  isScrolled: boolean;
  /** Scrolling down past `hideThreshold` hides the bar; scrolling up shows it. */
  isHidden: boolean;
  activeItem: number;
  searchOpen: boolean;
}

export interface WarAppBarController {
  getState(): WarAppBarControllerState;
  setContainerWidth(width: number): void;
  setScroll(y: number): void;
  setActiveItem(index: number): void;
  toggleOverflow(open?: boolean): void;
  setSearchOpen(open: boolean): void;
  subscribe(listener: (state: WarAppBarControllerState) => void): () => void;
  getRootProps(): Record<string, string>;
  getNavProps(): Record<string, string>;
  getSearchInputProps(): Record<string, string>;
  getOverflowTriggerProps(): Record<string, string | boolean>;
}

/**
 * The layout, overflow and scroll logic of the app bar without any markup:
 * which items fit, whether the bar is scrolled or hidden, and the ARIA
 * attributes each part needs. Build any header on top of it.
 */
/** Partitions navigation items into inline visible and overflow indices for a container width. */
function getPartitionAppBarItems(widths: readonly number[], width: number, gap: number, overflowWidth: number): Pick<WarAppBarControllerState, 'visible' | 'overflow'> {
  const total = widths.reduce((sum, w, i) => sum + w + (i ? gap : 0), 0);
  if (total <= width)
    return { visible: widths.map((_, index) => index), overflow: [] };
  // Reserve room for "More", then fill in priority order until the next item does not fit.
  let used = overflowWidth;
  const visible: number[] = [];
  for (let index = 0; index < widths.length; index += 1) {
    const next = used + gap + widths[index]!;
    if (next > width) break;
    used = next;
    visible.push(index);
  }
  return {
    visible,
    overflow: widths
    .map((_, index) => index)
    .filter((index) => !visible.includes(index)),
  };
}

/** Creates width-partitioning and scroll-tracking methods for an app-bar controller. */
function createAppBarScrollMethods(options: WarAppBarControllerOptions, gap: number, overflowWidth: number, scrollThreshold: number, hideThreshold: number, getState: () => WarAppBarControllerState, update: (patch: Partial<WarAppBarControllerState>) => void) {
  return {
    getState: getState,
    setContainerWidth(width: number) {
      const parts = getPartitionAppBarItems(options.itemWidths, width, gap, overflowWidth);
      update({
        containerWidth: width,
        ...parts,
        overflowOpen: parts.overflow.length ? getState().overflowOpen : false,
      });
    },
    setScroll(y: number) {
      const down = y > getState().scrollY;
      update({
        scrollY: y,
        isScrolled: y > scrollThreshold,
        isHidden:
          y > hideThreshold && down
            ? true
            : y < getState().scrollY
              ? false
              : getState().isHidden,
      });
    },
  };
}

/** Creates ARIA prop getters bound to the current app-bar controller state. */
function createAppBarAriaGetters(getState: () => WarAppBarControllerState, options: WarAppBarControllerOptions) {
  return {
    getRootProps: () => ({ role: 'banner' }),
    getNavProps: () => ({ role: 'navigation', 'aria-label': 'Main' }),
    getSearchInputProps: () => ({
      role: 'combobox',
      'aria-autocomplete': 'list',
      'aria-expanded': String(getState().searchOpen),
      ...(options.resultsId ? { 'aria-controls': options.resultsId } : {}),
    }),
    getOverflowTriggerProps: () => ({
      'aria-haspopup': 'menu',
      'aria-expanded': String(getState().overflowOpen),
      hidden: getState().overflow.length === 0,
    }),
  };
}

/** Creates app bar controller. */
export function createAppBarController(
  options: WarAppBarControllerOptions,
): WarAppBarController {
  const gap = options.gap ?? 8;
  const overflowWidth = options.overflowWidth ?? 48;
  const scrollThreshold = options.scrollThreshold ?? 16;
  const hideThreshold = options.hideThreshold ?? 80;
  const listeners = new Set<(state: WarAppBarControllerState) => void>();
  let state: WarAppBarControllerState = {
    containerWidth: Infinity,
    visible: options.itemWidths.map((_, index) => index),
    overflow: [],
    overflowOpen: false,
    scrollY: 0,
    isScrolled: false,
    isHidden: false,
    activeItem: 0,
    searchOpen: false,
  };

  const update = (patch: Partial<WarAppBarControllerState>): void => {
    state = { ...state, ...patch };
    for (const listener of [...listeners]) listener(state);
  };

  return {
    ...createAppBarScrollMethods(options, gap, overflowWidth, scrollThreshold, hideThreshold, () => state, update),
    setActiveItem: (index) => update({ activeItem: index }),
    toggleOverflow(open) {
      if (!state.overflow.length) return;
      update({ overflowOpen: open ?? !state.overflowOpen });
    },
    setSearchOpen: (open) => update({ searchOpen: open }),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    ...createAppBarAriaGetters(() => state, options),
  };
}
