import type { GridOverlay, OverlayType } from './overlay.js';

export type RenderedOverlayType = Exclude<OverlayType, 'none'>;

/** Context passed to every custom overlay renderer. */
export interface OverlayContext<TParams = unknown> {
  readonly type: RenderedOverlayType;
  /** Raw error for the 'error' overlay, otherwise undefined. */
  readonly error: unknown;
  /** Mapped, display-safe error text for the 'error' overlay. */
  readonly errorMessage: string;
  /** Re-runs the failed load. Returns false when it cannot run. */
  readonly retry: () => boolean;
  readonly displayedRowCount: number;
  /** True when a filter is active, so 'noRows' versus 'noMatch' can be explained. */
  readonly filterActive: boolean;
  readonly params: TParams;
}

/** A renderer result: an element, text, or nothing (the default is used). */
export type OverlayRendererResult =
  | Node
  | string
  | { readonly element: Node; readonly dispose?: () => void }
  | null
  | undefined
  | void;

export type OverlayRenderer<TParams = unknown> = (
  context: OverlayContext<TParams>,
) => OverlayRendererResult;

export interface OverlayRenderers<TParams = unknown> {
  readonly overlayNoRowsRenderer?: OverlayRenderer<TParams>;
  readonly overlayNoMatchRenderer?: OverlayRenderer<TParams>;
  readonly overlayLoadingRenderer?: OverlayRenderer<TParams>;
  readonly overlayErrorRenderer?: OverlayRenderer<TParams>;
}

export interface OverlayHostOptions<
  TParams = unknown,
> extends OverlayRenderers<TParams> {
  readonly overlay: GridOverlay;
  readonly overlayRendererParams?: TParams;
  readonly getDisplayedRowCount: () => number;
  readonly isFilterActive?: () => boolean;
  readonly getError?: () => { error: unknown; message: string } | undefined;
  readonly retry?: () => boolean;
  /** Receives renderer failures. Defaults to console.error. */
  readonly onRendererError?: (
    error: unknown,
    type: RenderedOverlayType,
  ) => void;
}

export interface OverlayHost<TParams = unknown> {
  /** Replaces renderers at runtime. Takes effect immediately. */
  setRenderers(renderers: OverlayRenderers<TParams>): void;
  setParams(params: TParams): void;
  /** Re-renders from the current overlay type. */
  refresh(): void;
  dispose(): void;
}

const rendererKeys: Record<RenderedOverlayType, keyof OverlayRenderers> = {
  noRows: 'overlayNoRowsRenderer',
  noMatch: 'overlayNoMatchRenderer',
  loading: 'overlayLoadingRenderer',
  error: 'overlayErrorRenderer',
};

/**
 * Renders the overlay into `container`, inside a live region the grid owns, so
 * custom content is always announced. A renderer that throws or returns
 * nothing falls back to the default text.
 */
export function createOverlayHost<TParams = unknown>(
  container: HTMLElement,
  options: OverlayHostOptions<TParams>,
): OverlayHost<TParams> {
  const doc = container.ownerDocument;
  const region = doc.createElement('div');
  let renderers: OverlayRenderers<TParams> = options;
  let params = options.overlayRendererParams as TParams;
  let cleanup: (() => void) | undefined;
  let disposed = false;
  const report =
    options.onRendererError ??
    ((error: unknown) => {
      console.error(error);
    });

  const unmount = () => {
    const release = cleanup;
    cleanup = undefined;
    region.replaceChildren();
    try {
      release?.();
    } catch (error) {
      report(error, 'noRows');
    }
  };

  const render = () => {
    if (disposed) return;
    const type = options.overlay.getOverlay();
    unmount();
    if (type === 'none') {
      region.hidden = true;
      region.removeAttribute('role');
      region.removeAttribute('aria-live');
      return;
    }
    region.hidden = false;
    region.setAttribute('role', type === 'error' ? 'alert' : 'status');
    region.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    region.setAttribute('aria-busy', String(type === 'loading'));
    const failure = type === 'error' ? options.getError?.() : undefined;
    const context: OverlayContext<TParams> = {
      type,
      error: failure?.error,
      errorMessage: failure?.message ?? options.overlay.getOverlayText(),
      retry: () => options.retry?.() ?? false,
      displayedRowCount: options.getDisplayedRowCount(),
      filterActive: options.isFilterActive?.() ?? false,
      params,
    };
    let node: Node | undefined;
    const renderer = renderers[rendererKeys[type]] as
      OverlayRenderer<TParams> | undefined;
    if (renderer) {
      try {
        const result = renderer(context);
        if (typeof result === 'string') node = doc.createTextNode(result);
        else if (result && 'element' in result) {
          node = result.element;
          cleanup = result.dispose;
        } else if (result) node = result as Node;
      } catch (error) {
        report(error, type);
        node = undefined;
      }
    }
    region.append(
      node ??
        doc.createTextNode(
          context.errorMessage || options.overlay.getOverlayText(),
        ),
    );
  };

  container.append(region);
  const stop = options.overlay.onChange(render);
  render();

  return {
    setRenderers(next) {
      renderers = next;
      render();
    },
    setParams(next) {
      params = next;
      render();
    },
    refresh: render,
    dispose() {
      if (disposed) return;
      stop();
      unmount();
      disposed = true;
      region.remove();
    },
  };
}
