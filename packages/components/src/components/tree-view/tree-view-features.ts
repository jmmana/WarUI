import { defineFeatures } from '../../base/features.js';

/** The optional parts of the tree and what asks for each. */
export const treeViewFeatures = defineFeatures({
  checkboxes: {
    props: {
      checkboxes: false,
      checkedKeys: undefined,
      defaultCheckedKeys: undefined,
    },
    load: () => import('./features/checkboxes.js'),
  },
  filter: {
    props: { filter: '' },
    load: () => import('./features/filter.js'),
  },
  virtual: {
    props: { virtual: false },
    load: () => import('./features/virtual.js'),
  },
  reorder: {
    props: { reorderable: false },
    load: () => import('./features/reorder.js'),
  },
  markup: { props: {}, load: () => import('./features/markup.js') },
  editing: {
    props: { editable: false },
    load: () => import('./features/editing.js'),
  },
  move: {
    props: { moveMode: false },
    load: () => import('./features/move-mode.js'),
  },
});
