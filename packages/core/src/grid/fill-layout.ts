import { GridConfigError } from './create-grid.js';

export type GridLayoutMode = 'fixed' | 'fill';
export type LayoutWarningCode = 'zero-height' | 'zero-width' | 'overflow';

/** Payload of the `layoutwarning` event. */
export interface LayoutWarningEvent {
  readonly code: LayoutWarningCode;
  readonly message: string;
  readonly remediation: string;
  readonly width: number;
  readonly height: number;
}

export interface LayoutViewport {
  readonly width: number;
  readonly height: number;
}

export interface LayoutObserver {
  observe(element: Element): void;
  disconnect(): void;
}

export interface FillLayoutOptions {
  /** Defaults to 'fill'. With 'fixed' the controller never measures. */
  readonly layout?: GridLayoutMode;
  /** Write width and height of 100% to the element. Defaults to true. */
  readonly applyStyles?: boolean;
  /** Observe the element and its parent. Defaults to ResizeObserver when available. */
  readonly createObserver?: (callback: () => void) => LayoutObserver;
  /** Schedules the measure of a frame. Defaults to requestAnimationFrame. */
  readonly schedule?: (run: () => void) => void;
  readonly onViewportChange?: (viewport: LayoutViewport) => void;
  readonly onLayoutWarning?: (event: LayoutWarningEvent) => void;
  /** Called when a warning condition no longer applies. */
  readonly onLayoutRecovered?: (code: LayoutWarningCode) => void;
}

export interface FillLayout {
  getLayout(): GridLayoutMode;
  setLayout(layout: GridLayoutMode): void;
  getViewport(): LayoutViewport;
  /** Measures now. Idempotent: nothing is emitted unless size or warnings changed. */
  refreshLayout(): LayoutViewport;
  getActiveWarnings(): readonly LayoutWarningCode[];
  /** Number of synchronous measures so far. */
  getMeasureCount(): number;
  dispose(): void;
}

const messages: Record<
  LayoutWarningCode,
  { message: string; remediation: string }
> = {
  'zero-height': {
    message: 'The grid has zero height.',
    remediation:
      'Give the parent a definite height. A flex or CSS grid child also needs min-height: 0, and a percent height needs sized ancestors.',
  },
  'zero-width': {
    message: 'The grid has zero width.',
    remediation:
      'Give the parent a definite width. A flex child also needs min-width: 0.',
  },
  overflow: {
    message: 'The grid is taller than its parent and overflows it.',
    remediation:
      'Add min-height: 0 to the flex or CSS grid item that contains the grid so it can shrink.',
  },
};

const defaultSchedule = (run: () => void) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
  else setTimeout(run, 16);
};

/**
 * Fill layout: the grid takes the content box of its parent. Size changes are
 * observed and measured at most once per frame. Zero or overflowing sizes emit
 * a `layoutwarning` (a callback and a DOM event on the element) with a fix.
 */
export function createFillLayout(
  element: HTMLElement,
  options: FillLayoutOptions = {},
): FillLayout {
  if (!element || typeof element.getAttribute !== 'function')
    throw new GridConfigError('element', 'expected an element');
  const check = (value: unknown): GridLayoutMode => {
    if (value !== 'fixed' && value !== 'fill')
      throw new GridConfigError('layout', 'expected "fixed" or "fill"');
    return value === 'fill' ? 'fill' : 'fixed';
  };
  let layout = check(options.layout ?? 'fill');
  const schedule = options.schedule ?? defaultSchedule;
  let viewport: LayoutViewport = { width: 0, height: 0 };
  const active = new Set<LayoutWarningCode>();
  let measures = 0;
  let pending = false;
  let disposed = false;

  if (options.applyStyles !== false && layout === 'fill') {
    element.style.width = '100%';
    element.style.height = '100%';
    element.style.minWidth = '0';
    element.style.minHeight = '0';
    element.style.boxSizing = 'border-box';
  }

  const measure = (): LayoutViewport => {
    if (disposed || layout !== 'fill') return viewport;
    measures++;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (width !== viewport.width || height !== viewport.height) {
      viewport = { width, height };
      try {
        options.onViewportChange?.(viewport);
      } catch (error) {
        console.error(error);
      }
    }
    const now = new Set<LayoutWarningCode>();
    if (height === 0) now.add('zero-height');
    if (width === 0) now.add('zero-width');
    const parent = element.parentElement;
    if (height > 0 && parent && element.offsetHeight > parent.clientHeight + 1)
      now.add('overflow');
    for (const code of now) {
      if (active.has(code)) continue;
      active.add(code);
      const event: LayoutWarningEvent = {
        code,
        ...messages[code],
        width,
        height,
      };
      try {
        options.onLayoutWarning?.(event);
      } catch (error) {
        console.error(error);
      }
      if (typeof CustomEvent === 'function')
        element.dispatchEvent(
          new CustomEvent('layoutwarning', { detail: event }),
        );
    }
    for (const code of [...active]) {
      if (now.has(code)) continue;
      active.delete(code);
      options.onLayoutRecovered?.(code);
    }
    return viewport;
  };

  const request = () => {
    if (pending || disposed || layout !== 'fill') return;
    pending = true;
    schedule(() => {
      pending = false;
      measure();
    });
  };

  let observer: LayoutObserver | undefined;
  const make =
    options.createObserver ??
    (typeof ResizeObserver === 'function'
      ? (cb: () => void): LayoutObserver => new ResizeObserver(() => cb())
      : undefined);
  if (make) {
    observer = make(request);
    observer.observe(element);
    if (element.parentElement) observer.observe(element.parentElement);
  }
  let media: MediaQueryList | undefined;
  const onDpr = () => {
    watchDpr();
    request();
  };
  function watchDpr() {
    media?.removeEventListener('change', onDpr);
    if (
      typeof matchMedia !== 'function' ||
      typeof devicePixelRatio !== 'number'
    )
      return;
    media = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
    media.addEventListener('change', onDpr);
  }
  watchDpr();
  measure();

  return {
    getLayout: () => layout,
    setLayout(next) {
      layout = check(next);
      if (layout === 'fill') measure();
      else {
        for (const code of [...active]) {
          active.delete(code);
          options.onLayoutRecovered?.(code);
        }
      }
    },
    getViewport: () => viewport,
    refreshLayout: measure,
    getActiveWarnings: () => [...active],
    getMeasureCount: () => measures,
    dispose() {
      if (disposed) return;
      disposed = true;
      observer?.disconnect();
      media?.removeEventListener('change', onDpr);
      active.clear();
    },
  };
}
