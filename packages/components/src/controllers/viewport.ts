export type KeyboardInsetMode = 'resize' | 'overlay';

/** The subset of VisualViewport that the tracker reads. */
export interface VisualViewportLike {
  readonly height: number;
  readonly offsetTop: number;
  readonly scale: number;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

/** A window, or a simulation of one (used by docs and tests). */
export interface ViewportSource {
  readonly innerHeight: number;
  readonly visualViewport?: VisualViewportLike | null;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

export interface ViewportMetrics {
  /** Layout viewport height (window.innerHeight). */
  layoutHeight: number;
  /** Visual viewport height, or the layout height when the API is unavailable. */
  visualHeight: number;
  offsetTop: number;
  /** Pixels covered by an on-screen keyboard. 0 for hardware keyboards and zoom. */
  keyboardInset: number;
}

export interface ViewportChangeDetail {
  height: number;
  keyboardInset: number;
  keyboardOpen: boolean;
  mode: KeyboardInsetMode;
}

export interface ViewportTrackerOptions {
  mode?: KeyboardInsetMode;
  /** When false, window.innerHeight is always used. Defaults to true. */
  respectVisualViewport?: boolean;
  /** Debounce for onChange in milliseconds. Defaults to 100. */
  debounceMs?: number;
  /** Element that receives the --war-viewport-* custom properties. */
  target?: () => HTMLElement | undefined;
  onChange?: (detail: ViewportChangeDetail) => void;
}

/** Smaller differences are browser chrome (URL bar), not a keyboard. */
const MIN_KEYBOARD_INSET = 80;

/** Measures the viewport using visualViewport when available, else innerHeight. */
export function measureViewport(
  source: ViewportSource,
  respectVisualViewport = true,
): ViewportMetrics {
  const layoutHeight = source.innerHeight;
  const viewport = respectVisualViewport ? source.visualViewport : undefined;
  if (!viewport) {
    return {
      layoutHeight,
      visualHeight: layoutHeight,
      offsetTop: 0,
      keyboardInset: 0,
    };
  }
  // Pinch zoom also shrinks the visual viewport; it is not a keyboard.
  const zoomed = viewport.scale > 1.01;
  const inset = Math.round(
    layoutHeight - viewport.height - viewport.offsetTop,
  );
  return {
    layoutHeight,
    visualHeight: viewport.height,
    offsetTop: viewport.offsetTop,
    keyboardInset: !zoomed && inset >= MIN_KEYBOARD_INSET ? inset : 0,
  };
}

/** Height available to the layout: resize mode follows the visual viewport. */
export function usableHeight(
  metrics: ViewportMetrics,
  mode: KeyboardInsetMode,
): number {
  return mode === 'resize' && metrics.keyboardInset > 0
    ? metrics.visualHeight
    : metrics.layoutHeight;
}

/**
 * Returns how many pixels to scroll so a rectangle (in layout viewport
 * coordinates) is inside the visible area. Positive scrolls down.
 */
export function visibleShift(
  rect: { top: number; bottom: number },
  metrics: ViewportMetrics,
): number {
  const top = metrics.offsetTop;
  const bottom =
    metrics.keyboardInset > 0
      ? metrics.offsetTop + metrics.visualHeight
      : metrics.layoutHeight;
  if (rect.top < top) return rect.top - top;
  if (rect.bottom > bottom)
    return Math.max(0, Math.min(rect.bottom - bottom, rect.top - top));
  return 0;
}

/**
 * Tracks the visual viewport. Custom properties update immediately so the
 * layout never lags behind the keyboard; onChange is debounced.
 */
export class ViewportTracker {
  private current: ViewportMetrics;
  private mode: KeyboardInsetMode;
  private timer?: ReturnType<typeof setTimeout>;
  private detach?: () => void;
  private lastKey?: string;

  constructor(
    private readonly source: ViewportSource,
    private readonly options: ViewportTrackerOptions = {},
  ) {
    this.mode = options.mode ?? 'resize';
    this.current = measureViewport(source, this.respect);
  }

  private get respect(): boolean {
    return this.options.respectVisualViewport !== false;
  }

  get metrics(): ViewportMetrics {
    return this.current;
  }

  get height(): number {
    return usableHeight(this.current, this.mode);
  }

  get running(): boolean {
    return this.detach !== undefined;
  }

  start(): void {
    if (this.detach) return;
    this.refresh();
    this.lastKey = this.key();
    const viewport = this.respect ? this.source.visualViewport : undefined;
    const target = viewport ?? this.source;
    const types = viewport ? ['resize', 'scroll'] : ['resize'];
    for (const type of types) target.addEventListener(type, this.onChange);
    this.detach = () => {
      for (const type of types) target.removeEventListener(type, this.onChange);
    };
  }

  stop(): void {
    if (!this.detach) return;
    this.detach();
    this.detach = undefined;
    clearTimeout(this.timer);
    this.timer = undefined;
    const style = this.options.target?.()?.style;
    style?.removeProperty('--war-viewport-height');
    style?.removeProperty('--war-keyboard-inset');
    style?.removeProperty('--war-viewport-offset-top');
  }

  setMode(mode: KeyboardInsetMode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    if (this.detach) this.onChange();
  }

  private key(): string {
    return `${this.height}:${this.current.keyboardInset}:${this.mode}`;
  }

  private refresh(): void {
    this.current = measureViewport(this.source, this.respect);
    const style = this.options.target?.()?.style;
    if (!style) return;
    style.setProperty('--war-viewport-height', `${this.height}px`);
    style.setProperty('--war-keyboard-inset', `${this.current.keyboardInset}px`);
    style.setProperty(
      '--war-viewport-offset-top',
      `${this.mode === 'resize' ? this.current.offsetTop : 0}px`,
    );
  }

  private readonly onChange = (): void => {
    this.refresh();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      const key = this.key();
      if (key === this.lastKey) return;
      this.lastKey = key;
      this.options.onChange?.({
        height: this.height,
        keyboardInset: this.current.keyboardInset,
        keyboardOpen: this.current.keyboardInset > 0,
        mode: this.mode,
      });
    }, this.options.debounceMs ?? 100);
  };
}