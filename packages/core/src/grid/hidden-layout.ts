import { GridConfigError } from './create-grid.js';

export interface HiddenLayoutViewport {
  readonly width: number;
  readonly height: number;
}

export interface HiddenLayoutObserver {
  observe(element: Element): void;
  disconnect(): void;
}

export interface HiddenLayoutOptions {
  /** Observe size and visibility and re-measure on reveal. Defaults to true. */
  readonly autoMeasure?: boolean;
  /** Run onAutoSize once at the first non-zero layout. Defaults to true. */
  readonly autoSizeColumns?: boolean;
  /** Called exactly once, at the first non-zero layout, when autoSizeColumns is on. */
  readonly onAutoSize?: (viewport: HiddenLayoutViewport) => void;
  /** Called after the first non-zero layout. */
  readonly onLayoutReady?: (viewport: HiddenLayoutViewport) => void;
  /** Called for later non-zero size changes. */
  readonly onViewportChange?: (viewport: HiddenLayoutViewport) => void;
  readonly createResizeObserver?: (
    callback: () => void,
  ) => HiddenLayoutObserver;
  readonly createVisibilityObserver?: (
    callback: () => void,
  ) => HiddenLayoutObserver;
  /** Schedules a coalesced measure. Defaults to requestAnimationFrame. */
  readonly schedule?: (run: () => void) => void;
}

export interface HiddenLayout {
  isReady(): boolean;
  isHidden(): boolean;
  getViewport(): HiddenLayoutViewport;
  /** Measures now, even when auto measure is off. */
  refreshLayout(): HiddenLayoutViewport;
  /** Number of measures that read a changed size. Unchanged reads are skipped. */
  getMeasureCount(): number;
  dispose(): void;
}

const defaultSchedule = (run: () => void) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
  else setTimeout(run, 16);
};

/**
 * Defers column sizing while the grid has no size (display:none, hidden,
 * closed details, content-visibility) and sizes once on the first reveal.
 * It never moves focus.
 */
export function createHiddenLayout(
  element: HTMLElement,
  options: HiddenLayoutOptions = {},
): HiddenLayout {
  if (!element || typeof element.getAttribute !== 'function')
    throw new GridConfigError('element', 'expected an element');
  const autoMeasure = options.autoMeasure !== false;
  const autoSize = options.autoSizeColumns !== false;
  const schedule = options.schedule ?? defaultSchedule;
  let viewport: HiddenLayoutViewport = { width: 0, height: 0 };
  let last: HiddenLayoutViewport | undefined;
  let ready = false;
  let hidden = true;
  let measures = 0;
  let pending = false;
  let disposed = false;

  const guard = (run: () => void) => {
    try {
      run();
    } catch (error) {
      console.error(error);
    }
  };

  const measure = (force: boolean): HiddenLayoutViewport => {
    if (disposed) return viewport;
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (!force && last && last.width === width && last.height === height)
      return viewport;
    last = { width, height };
    viewport = last;
    measures++;
    hidden = width === 0 || height === 0;
    if (hidden) return viewport;
    if (!ready) {
      ready = true;
      if (autoSize && options.onAutoSize)
        guard(() => options.onAutoSize?.(viewport));
      guard(() => options.onLayoutReady?.(viewport));
      if (typeof CustomEvent === 'function')
        element.dispatchEvent(
          new CustomEvent('layoutready', { detail: viewport }),
        );
    } else guard(() => options.onViewportChange?.(viewport));
    return viewport;
  };

  const request = () => {
    if (pending || disposed) return;
    pending = true;
    schedule(() => {
      pending = false;
      measure(false);
    });
  };

  const observers: HiddenLayoutObserver[] = [];
  const details: HTMLElement[] = [];
  if (autoMeasure) {
    const resize =
      options.createResizeObserver ??
      (typeof ResizeObserver === 'function'
        ? (cb: () => void): HiddenLayoutObserver =>
            new ResizeObserver(() => cb())
        : undefined);
    if (resize) {
      const o = resize(request);
      o.observe(element);
      observers.push(o);
    }
    const visibility =
      options.createVisibilityObserver ??
      (typeof IntersectionObserver === 'function'
        ? (cb: () => void): HiddenLayoutObserver =>
            new IntersectionObserver(() => cb())
        : undefined);
    if (visibility) {
      const o = visibility(request);
      o.observe(element);
      observers.push(o);
    }
    for (
      let node: HTMLElement | null = element.parentElement;
      node;
      node = node.parentElement
    )
      if (node.tagName === 'DETAILS') {
        node.addEventListener('toggle', request);
        details.push(node);
      }
  }
  measure(true);

  return {
    isReady: () => ready,
    isHidden: () => hidden,
    getViewport: () => viewport,
    refreshLayout: () => measure(true),
    getMeasureCount: () => measures,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const o of observers) o.disconnect();
      for (const d of details) d.removeEventListener('toggle', request);
    },
  };
}
