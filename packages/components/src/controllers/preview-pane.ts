export type PreviewState<T, R> =
  | { status: 'empty' }
  | { status: 'loading'; item: T }
  | { status: 'ready'; item: T; content: R }
  | { status: 'error'; item: T; error: unknown };

export interface PreviewLoaderOptions<T, R> {
  /** Loads preview content. The signal aborts when a newer item becomes active. */
  load: (item: T, signal: AbortSignal) => Promise<R> | R;
  onState: (state: PreviewState<T, R>) => void;
  /** Delay before loading, so rapid arrow-key repeat does not load every item. Default 80. */
  debounceMs?: number;
}

export interface PreviewLoader<T> {
  /** Call from activeItemChange. Pass undefined when nothing is active. */
  show(item: T | undefined): void;
  dispose(): void;
}

export const PREVIEW_FOCUS_SHORTCUT = 'Alt+ArrowRight';

/**
 * Drives the preview pane. Only the latest request can update state: earlier
 * requests are aborted and their late results discarded. Loader errors become
 * an error state and never affect the result list.
 */
export function createPreviewLoader<T, R>(
  options: PreviewLoaderOptions<T, R>,
): PreviewLoader<T> {
  const debounceMs = options.debounceMs ?? 80;
  let request = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;
  let disposed = false;

  const cancel = (): void => {
    request++;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    controller?.abort();
    controller = undefined;
  };

  const run = (item: T, id: number): void => {
    const current = new AbortController();
    controller = current;
    options.onState({ status: 'loading', item });
    let result: Promise<R>;
    try {
      result = Promise.resolve(options.load(item, current.signal));
    } catch (error) {
      result = Promise.reject(error);
    }
    result.then(
      (content) => {
        if (request === id) options.onState({ status: 'ready', item, content });
      },
      (error: unknown) => {
        if (request === id) options.onState({ status: 'error', item, error });
      },
    );
  };

  return {
    show(item) {
      if (disposed) return;
      cancel();
      if (item === undefined) {
        options.onState({ status: 'empty' });
        return;
      }
      const id = request;
      if (debounceMs <= 0) run(item, id);
      else
        timer = setTimeout(() => {
          timer = undefined;
          run(item, id);
        }, debounceMs);
    },
    dispose() {
      disposed = true;
      cancel();
    },
  };
}

/** Validates previewWidth ("50%", "320px" or a pixel number) and returns a CSS length. */
export function resolvePreviewWidth(width: string | number = '40%'): string {
  if (typeof width === 'number') {
    if (!Number.isFinite(width) || width <= 0)
      throw new RangeError('previewWidth must be positive');
    return `${width}px`;
  }
  if (!/^\d+(\.\d+)?(%|px)$/.test(width) || Number.parseFloat(width) <= 0)
    throw new TypeError(`Invalid previewWidth: ${width}`);
  return width;
}

/**
 * Attributes for the preview pane: a labelled region. When focusable, the pane
 * is reachable by PREVIEW_FOCUS_SHORTCUT (tabindex -1) but is never a tab stop
 * and never receives focus automatically.
 */
export function previewRegionAttributes(
  label: string,
  focusable = false,
): Record<string, string> {
  if (!label.trim()) throw new TypeError('The preview region requires a label');
  return {
    role: 'region',
    'aria-label': label,
    ...(focusable ? { tabindex: '-1' } : {}),
  };
}