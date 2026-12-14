export interface GridAdaptiveOptions {
  readonly breakpoint: number;
  readonly mode: 'fullscreen' | 'bottomSheet';
}

export interface GridAdaptivePopup {
  readonly adaptive: boolean;
  readonly mode: 'popover' | 'fullscreen' | 'bottomSheet';
  readonly minTarget: number;
}

/** Popups switch to the adaptive mode below the breakpoint; touch targets grow to 44px there. */
export function gridAdaptivePopup(
  viewportWidth: number,
  opts: GridAdaptiveOptions,
): GridAdaptivePopup {
  const adaptive = viewportWidth < opts.breakpoint;
  return {
    adaptive,
    mode: adaptive ? opts.mode : 'popover',
    minTarget: adaptive ? 44 : 24,
  };
}

/** Closing restores grid state and focus. */
export function gridClosePopup(state: {
  focusedCell: string;
  scrollTop: number;
}): { restoreFocus: string; scrollTop: number } {
  return { restoreFocus: state.focusedCell, scrollTop: state.scrollTop };
}
