import { createToaster, type WarToastType } from './toast-store.js';

export type WarToastFrameMode = 'isolated' | 'forward' | 'auto';

export interface FrameToastMessage {
  type: 'war-toast-frame';
  message: string;
  toastType?: WarToastType;
  duration?: number;
}

interface FrameWindow {
  addEventListener(
    type: 'message',
    listener: (event: { data: unknown; origin: string }) => void,
  ): void;
  removeEventListener(
    type: 'message',
    listener: (event: { data: unknown; origin: string }) => void,
  ): void;
  postMessage(message: unknown, targetOrigin: string): void;
  parent?: FrameWindow;
  dispatchEvent?: (event: Event) => boolean;
}

export function isFrameToastMessage(data: unknown): data is FrameToastMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    (data as Record<string, unknown>)['type'] === 'war-toast-frame' &&
    typeof (data as Record<string, unknown>)['message'] === 'string'
  );
}

export interface WarToastFrameBridge {
  /** Child side: show here or forward to the parent, per `mode`. */
  show(
    message: string,
    options?: { type?: WarToastType; duration?: number },
  ): void;
  stop(): void;
}

/**
 * Parent side: pass `allowOrigins`; messages from other origins are dropped and
 * reported through the `war-toast-frame-rejected` event on `win`.
 * Child side: pass `parentOrigin` and a `mode`. `auto` forwards when the page
 * is embedded and falls back to a local toaster when forwarding is not possible.
 */
/** Creates the postMessage listener that validates origins and forwards toasts to the store. */
function createFrameMessageListener(win: FrameWindow, allowed: Set<string>, store: ReturnType<typeof createToaster>) {
  return (event: { data: unknown; origin: string }) => {
    if (!isFrameToastMessage(event.data)) return;
    if (!allowed.has(event.origin)) {
      win.dispatchEvent?.(
        new CustomEvent('war-toast-frame-rejected', {
          detail: { origin: event.origin },
        }),
      );
      return;
    }
    store.show(event.data.message, {
      type: event.data.toastType,
      duration: event.data.duration,
    });
  };
}

export function createFrameBridge(options: {
  win: FrameWindow;
  mode?: WarToastFrameMode;
  allowOrigins?: readonly string[];
  parentOrigin?: string;
  toasterId?: string;
  fallbackLocal?: boolean;
}): WarToastFrameBridge {
  const store = createToaster({ id: options.toasterId ?? 'default' });
  const allowed = new Set(options.allowOrigins ?? []);
  const listener = createFrameMessageListener(options.win, allowed, store);
  if (allowed.size > 0) options.win.addEventListener('message', listener);
  const mode = options.mode ?? 'auto';
  return {
    show(message, showOptions = {}) {
      const embedded =
        options.win.parent !== undefined && options.win.parent !== options.win;
      const canForward = embedded && options.parentOrigin !== undefined;
      if (mode !== 'isolated' && canForward) {
        options.win.parent!.postMessage(
          {
            type: 'war-toast-frame',
            message,
            toastType: showOptions.type,
            duration: showOptions.duration,
          } satisfies FrameToastMessage,
          options.parentOrigin!,
        );
        return;
      }
      if (mode === 'forward' && options.fallbackLocal === false) return;
      store.show(message, showOptions);
    },
    stop() {
      options.win.removeEventListener('message', listener);
    },
  };
}
