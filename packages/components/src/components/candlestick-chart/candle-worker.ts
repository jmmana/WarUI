import { runRequest, type CandleWorkerRequest } from './candle-worker-core.js';

/** Entry of the indicator worker: answers each request with its result. */
const scope = self as unknown as {
  addEventListener(
    type: 'message',
    listener: (event: { data: CandleWorkerRequest }) => void,
  ): void;
  postMessage(message: unknown): void;
};

scope.addEventListener('message', (event) => {
  scope.postMessage(runRequest(event.data));
});
