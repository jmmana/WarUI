import type { RowDataLoader, RowDataLoadState } from './async-row-data.js';
import type { OverlayType } from './overlay.js';

export type ErrorOverlayMode = 'replace' | 'banner';

export interface ErrorOverlayState {
  /** True while an error is shown and not dismissed. */
  readonly visible: boolean;
  readonly mode: ErrorOverlayMode;
  /** Mapped, plain text. Never a stack trace and never markup. */
  readonly message: string;
  /** False when 'replace' hides the rows; true for the banner and when nothing is shown. */
  readonly rowsVisible: boolean;
  readonly retrying: boolean;
}

export interface ErrorOverlayOptions<TRow extends object> {
  readonly loader: RowDataLoader<TRow>;
  /** Defaults to 'replace'. */
  readonly errorOverlayMode?: ErrorOverlayMode;
  /** Text used when getErrorMessage is absent or returns an empty value. */
  readonly overlayErrorText?: string;
  /** Maps any thrown value to the displayed text. */
  readonly getErrorMessage?: (error: unknown) => string;
  readonly onShown?: (message: string) => void;
}

export interface ErrorOverlay {
  getState(): ErrorOverlayState;
  /** Shows the error overlay for any value, without a loader failure. */
  showErrorOverlay(error?: unknown): void;
  /** Hides the overlay until the next failure. */
  dismiss(): void;
  /** Calls the loader again. Returns false when a request is already in flight. */
  retryLoad(): boolean;
  setMode(mode: ErrorOverlayMode): void;
  /** Error has precedence over every other overlay type in 'replace' mode. */
  resolveOverlay(base: OverlayType): OverlayType;
  subscribe(listener: (state: ErrorOverlayState) => void): () => void;
  /**
   * Mounts a role=alert region with the message and a native Retry button.
   * Focus moves to the button once per error unless `isEditing` is true.
   */
  mount(
    container: HTMLElement,
    options?: { isEditing?: () => boolean; retryLabel?: string },
  ): () => void;
  dispose(): void;
}

const fallbackText = 'Failed to load rows';

/** Error overlay and retry for a row data loader. */
export function createErrorOverlay<TRow extends object>(
  options: ErrorOverlayOptions<TRow>,
): ErrorOverlay {
  const { loader } = options;
  let mode: ErrorOverlayMode = options.errorOverlayMode ?? 'replace';
  let message = '';
  let visible = false;
  let retrying = false;
  let disposed = false;
  const listeners = new Set<(state: ErrorOverlayState) => void>();

  const map = (error: unknown): string => {
    let text: unknown;
    try {
      text = options.getErrorMessage?.(error);
    } catch {
      text = undefined;
    }
    return typeof text === 'string' && text !== ''
      ? text
      : (options.overlayErrorText ?? fallbackText);
  };
  const snapshot = (): ErrorOverlayState => ({
    visible,
    mode,
    message,
    rowsVisible: !visible || mode === 'banner',
    retrying,
  });
  const emit = () => {
    const state = snapshot();
    for (const listener of [...listeners]) listener(state);
  };
  const show = (error: unknown) => {
    message = map(error);
    visible = true;
    emit();
    options.onShown?.(message);
  };

  const release = loader.subscribe((state: RowDataLoadState) => {
    if (disposed) return;
    retrying = state.loading && visible;
    if (state.loading) {
      if (visible) emit();
    } else if (state.failed) {
      show(state.error);
    } else if (visible) {
      visible = false;
      retrying = false;
      emit();
    } else emit();
  });

  return {
    getState: snapshot,
    showErrorOverlay(error) {
      if (!disposed) show(error);
    },
    dismiss() {
      if (disposed || !visible) return;
      visible = false;
      emit();
    },
    retryLoad() {
      if (disposed || loader.isBusy()) return false;
      loader.reload();
      return true;
    },
    setMode(next) {
      mode = next;
      emit();
    },
    resolveOverlay: (base) => (visible && mode === 'replace' ? 'error' : base),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    mount(container, mountOptions = {}) {
      const doc = container.ownerDocument;
      const root = doc.createElement('div');
      const text = doc.createElement('p');
      text.setAttribute('role', 'alert');
      const retry = doc.createElement('button');
      retry.type = 'button';
      retry.textContent = mountOptions.retryLabel ?? 'Retry';
      const close = doc.createElement('button');
      close.type = 'button';
      close.textContent = 'Dismiss';
      retry.addEventListener('click', () => this.retryLoad());
      close.addEventListener('click', () => this.dismiss());
      root.append(text, retry, close);
      let focused = false;
      const render = (state: ErrorOverlayState) => {
        root.hidden = !state.visible;
        close.hidden = state.mode !== 'banner';
        retry.disabled = state.retrying;
        retry.setAttribute('aria-disabled', String(state.retrying));
        if (!state.visible) {
          focused = false;
          text.textContent = '';
          return;
        }
        // textContent only: error text is never parsed as markup.
        if (text.textContent !== state.message)
          text.textContent = state.message;
        if (!focused && !mountOptions.isEditing?.()) {
          focused = true;
          retry.focus();
        }
      };
      container.append(root);
      render(snapshot());
      const stop = this.subscribe(render);
      return () => {
        stop();
        root.remove();
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      release();
      listeners.clear();
    },
  };
}
