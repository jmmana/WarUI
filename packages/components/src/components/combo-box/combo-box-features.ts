import { defineFeatures } from '../../base/features.js';

/** The lazily loaded features of the combo box and the properties that load them. */
export const comboBoxFeatures = defineFeatures({
  async: {
    props: { dataSource: undefined, adapter: undefined },
    load: () => import('./features/async.js'),
  },
  groups: {
    props: { groupBy: undefined, virtualScroll: false },
    load: () => import('./features/groups.js'),
  },
  multiple: {
    props: { multiple: false },
    load: () => import('./features/multiple.js'),
  },
  tree: {
    props: { popupType: 'listbox' },
    load: () => import('./features/tree.js'),
  },
  grid: {
    props: { popupType: 'listbox', columns: undefined },
    load: () => import('./features/grid.js'),
  },
  fastFilter: {
    props: {
      memoizeFilter: false,
      incrementalRendering: false,
      filterWorker: false,
    },
    load: () => import('./features/fast-filter.js'),
  },
  validation: {
    props: ['validators', 'asyncValidators', 'schema', 'externalErrors'],
    load: () => import('./features/validation.js'),
  },
});
