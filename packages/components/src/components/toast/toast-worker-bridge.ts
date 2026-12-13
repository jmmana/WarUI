import { createToaster, type WarToastType } from './toast-store.js';

/** Message a worker or service worker posts to the page. */
export type WorkerToastMessage =
  | {
      type: 'war-toast';
      op: 'show';
      message: string;
      toastType?: WarToastType;
      id?: string;
      duration?: number;
    }
  | { type: 'war-toast'; op: 'dismiss'; id: string }
  | { type: 'war-toast'; op: 'swUpdate' };

interface MessageSource {
  addEventListener(
    type: 'message',
    listener: (event: { data: unknown }) => void,
  ): void;
  removeEventListener(
    type: 'message',
    listener: (event: { data: unknown }) => void,
  ): void;
}

interface MessageTarget {
  postMessage(message: unknown): void;
}

export function isWorkerToastMessage(
  data: unknown,
): data is WorkerToastMessage {
  if (typeof data !== 'object' || data === null) return false;
  const value = data as Record<string, unknown>;
  if (value['type'] !== 'war-toast') return false;
  if (value['op'] === 'show') return typeof value['message'] === 'string';
  if (value['op'] === 'dismiss') return typeof value['id'] === 'string';
  return value['op'] === 'swUpdate';
}

export const workerToast = {
  post(target: MessageTarget, message: WorkerToastMessage): void {
    target.postMessage(message);
  },
};

export interface WarToastWorkerBridge {
  stop(): void;
}

/**
 * Listens on a ServiceWorkerContainer, Worker or BroadcastChannel (anything
 * with `message` events) and turns valid messages into toasts. The
 * `swUpdate` message shows "New version available" with a Reload action that
 * calls `onReload`.
 */
export function createWorkerBridge(options: {
  source: MessageSource;
  toasterId?: string;
  onReload?: () => void;
  labels?: { update: string; reload: string };
}): WarToastWorkerBridge {
  const store = createToaster({ id: options.toasterId ?? 'default' });
  const labels = options.labels ?? {
    update: 'A new version is available',
    reload: 'Reload',
  };
  const listener = (event: { data: unknown }) => {
    const data = event.data;
    if (!isWorkerToastMessage(data)) return;
    if (data.op === 'show')
      store.show(data.message, {
        type: data.toastType,
        id: data.id,
        duration: data.duration,
      });
    else if (data.op === 'dismiss') store.dismiss(data.id);
    else
      store.show(labels.update, {
        id: 'sw-update',
        type: 'info',
        duration: 0,
        actions: [{ id: 'reload', label: labels.reload }],
      });
  };
  options.source.addEventListener('message', listener);
  const off = store.onAction((event) => {
    if (event.actionId === 'reload') options.onReload?.();
  });
  return {
    stop() {
      options.source.removeEventListener('message', listener);
      off();
    },
  };
}

/** The usual PWA recipe: ask the waiting worker to take over, then reload. */
export function swUpdateRecipe(
  registration: { waiting: MessageTarget | null },
  reload: () => void,
): () => void {
  return () => {
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    reload();
  };
}
