import {
  startColumnarWorker,
  type ColumnarWorkerScope,
} from '@warlockcode/warui-core';

// GRID-A01-F30: the columnar engine host runs inside this dedicated worker.
startColumnarWorker(self as unknown as ColumnarWorkerScope);
