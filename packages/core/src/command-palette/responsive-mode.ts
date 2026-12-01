/**
 * Responsive presentation mode mapping (COMM-A02-F18, issue #253).
 *
 * Framework-free and DOM-free. A mode is either one fixed mode or a
 * mobile-first map keyed by breakpoint name.
 */

export type PresentationMode = 'modal' | 'inline' | 'popover' | 'drawer' | 'sheet';
export type NamedBreakpoint = 'sm' | 'md' | 'lg' | 'xl';
export type Breakpoint = 'base' | NamedBreakpoint;
export type ResponsiveMode =
  | PresentationMode
  | Partial<Record<Breakpoint, PresentationMode>>;
/** Minimum viewport/container width in px at which each named breakpoint starts. */
export type BreakpointMap = Partial<Record<NamedBreakpoint, number>>;
export type PointerType = 'coarse' | 'fine';

export const DEFAULT_BREAKPOINTS: Readonly<Record<NamedBreakpoint, number>> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** Used when a map has no `base` entry. */
export const DEFAULT_MODE: PresentationMode = 'modal';
/** Default debounce, in ms, for mode changes. */
export const DEFAULT_MODE_DEBOUNCE = 100;

export interface ResolveModeOptions {
  /** Current width in px. Leave undefined on the server: the base mode is used. */
  width?: number | undefined;
  breakpoints?: BreakpointMap | undefined;
  pointer?: PointerType | undefined;
  /** Mode that replaces the width-resolved mode when `pointer` is 'coarse'. */
  coarseMode?: PresentationMode | undefined;
}

/** Resolves the presentation mode. Mobile-first: the largest matching breakpoint wins. */
export function resolveMode(
  mode: ResponsiveMode,
  options: ResolveModeOptions = {},
): PresentationMode {
  const { width, pointer, coarseMode } = options;
  if (pointer === 'coarse' && coarseMode) return coarseMode;
  if (typeof mode === 'string') return mode;
  let resolved = mode.base ?? DEFAULT_MODE;
  if (width === undefined || !Number.isFinite(width)) return resolved;
  const points: Record<NamedBreakpoint, number> = {
    ...DEFAULT_BREAKPOINTS,
    ...options.breakpoints,
  };
  const names: readonly NamedBreakpoint[] = ['sm', 'md', 'lg', 'xl'];
  const ascending = names
    .filter((name) => mode[name] !== undefined)
    .sort((a, b) => points[a] - points[b]);
  for (const name of ascending) {
    const entry = mode[name];
    if (entry !== undefined && width >= points[name]) resolved = entry;
  }
  return resolved;
}

/** The inline mode is always visible, so it ignores the open state. */
export function ignoresOpenState(mode: PresentationMode): boolean {
  return mode === 'inline';
}

export interface ResolvedModeNotifierOptions {
  /** Debounce in ms. 0 or less applies changes immediately. Default: 100. */
  debounceMs?: number;
  /** Called once per committed change. Components emit `resolvedModeChange` after their next render. */
  onChange: (mode: PresentationMode, previous: PresentationMode) => void;
  setTimer?: (callback: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export interface ResolvedModeNotifier {
  /** The mode currently in use (after debounce). */
  readonly current: PresentationMode;
  /** Offers a newly resolved mode. */
  update(candidate: PresentationMode): void;
  dispose(): void;
}

/**
 * Debounces mode changes so resizing near a breakpoint does not flicker. A
 * candidate that returns to the current mode before the timer fires produces
 * no change at all.
 */
export function createResolvedModeNotifier(
  initial: PresentationMode,
  options: ResolvedModeNotifierOptions,
): ResolvedModeNotifier {
  const delay = options.debounceMs ?? DEFAULT_MODE_DEBOUNCE;
  const setTimer =
    options.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer =
    options.clearTimer ??
    ((handle: unknown) => {
      clearTimeout(handle as ReturnType<typeof setTimeout>);
    });
  let current = initial;
  let timer: unknown;
  let pending = false;

  const cancel = (): void => {
    if (pending) clearTimer(timer);
    pending = false;
  };
  const commit = (mode: PresentationMode): void => {
    if (mode === current) return;
    const previous = current;
    current = mode;
    options.onChange(mode, previous);
  };

  return {
    get current() {
      return current;
    },
    update(candidate) {
      cancel();
      if (candidate === current) return;
      if (delay <= 0) {
        commit(candidate);
        return;
      }
      pending = true;
      timer = setTimer(() => {
        pending = false;
        commit(candidate);
      }, delay);
    },
    dispose: cancel,
  };
}