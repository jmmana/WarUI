import {
  executeLayoutCommand,
  type LayoutWorkerCommand,
} from './layout-demo.js';

self.addEventListener('message', (event: MessageEvent<LayoutWorkerCommand>) => {
  self.postMessage(executeLayoutCommand(event.data));
});
