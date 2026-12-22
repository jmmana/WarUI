import { createWorkerHandler, type WorkerRequest } from './combo-filter.js';

/**
 * Self-hosted filter worker for `WarComboBox`. Load it with
 * `new Worker(new URL('./combo-filter-worker.js', import.meta.url), { type: 'module' })`.
 * It makes no network calls and only answers messages from its page.
 */
const scope = self as unknown as {
  postMessage(message: unknown): void;
  addEventListener(
    type: 'message',
    listener: (e: MessageEvent<WorkerRequest>) => void,
  ): void;
};
const handle = createWorkerHandler((message) => scope.postMessage(message));
scope.addEventListener('message', (event) => handle(event.data));
