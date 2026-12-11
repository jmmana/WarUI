/** Entry of the optional tokenizer worker. Serve this file (or its build) from your own origin and pass its URL as `worker-url`. */
import { handleTokenizeMessage, type TokenizeRequest } from './token-worker.js';

interface WorkerScope {
  addEventListener(type: 'message', fn: (e: { data: TokenizeRequest }) => void): void;
  postMessage(message: unknown): void;
}
const scope = globalThis as unknown as WorkerScope;
scope.addEventListener('message', (e) => {
  void handleTokenizeMessage(e.data).then((r) => scope.postMessage(r));
});
