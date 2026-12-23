import { DataListBaseStateUndo } from './data-list-base-state-undo.js';
import { getDataListHost } from './data-list-host.js';
import { handleSetItems } from './data-list-items-source.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Streaming from './features/streaming.js';
import type { WarDataListPatch } from './types.js';

export class DataListBaseStreaming extends DataListBaseStateUndo {

  applyPatch(ops: WarDataListPatch[]): void {
    handleFeatureCall<typeof Streaming>(this, 'streaming', (feature) =>
      feature.applyPatch(getDataListHost(this), ops, handleSetItems),
    );
  }
}
