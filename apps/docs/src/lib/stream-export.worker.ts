import {
  startStreamWorker,
  type StreamWorkerScope,
} from '@warlockcode/warui-core';

// GRID-A20-F25: streaming export encoders and import decoders run in this worker.
startStreamWorker(self as unknown as StreamWorkerScope);
