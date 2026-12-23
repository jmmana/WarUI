import { defineFeatures } from '../../base/features.js';

/** The lazy features of the accordion list, each with the properties that load it. */
export const ACCORDION_FEATURES = defineFeatures({
  theme: {
    props: { theme: '' },
    load: () => import('./features/theme.js'),
  },
  reorder: {
    props: { reorderable: false },
    load: () => import('./features/reorder.js'),
  },
  sticky: {
    props: { stickyHeaders: false, stickySections: false, stickyOffset: 0 },
    load: () => import('./features/sticky.js'),
  },
  search: {
    props: {
      searchable: false,
      searchQuery: '',
      filterPredicate: undefined,
      matchNavigation: false,
      highlightMatches: false,
    },
    load: () => import('./features/search.js'),
  },
  persist: {
    props: { persistKey: '', persistStorage: 'local' },
    load: () => import('./features/persist.js'),
  },
});
