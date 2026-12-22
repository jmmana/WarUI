import type { PropertyDeclarations } from 'lit';

/** Reactive properties of the server row models. */
export const TREE_SERVER_PROPERTIES: PropertyDeclarations = {
  rowModelType: { attribute: 'row-model-type' },
  totalRootCount: { attribute: 'total-root-count', type: Number },
  loadingRowRenderer: { attribute: false },
  childLoadMode: { attribute: 'child-load-mode' },
  blockSize: { attribute: 'block-size', type: Number },
  maxBlocksInCache: { attribute: 'max-blocks-in-cache', type: Number },
  infiniteSource: { attribute: 'infinite-source' },
  infiniteDebounceMs: { attribute: 'infinite-debounce-ms', type: Number },
  worker: { attribute: false },
  perfOverlay: { attribute: 'perf-overlay', type: Boolean },
  benchmarkPreset: { attribute: 'benchmark-preset' },
};
