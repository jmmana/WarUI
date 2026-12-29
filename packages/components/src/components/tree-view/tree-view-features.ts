import { defineFeatures } from '../../base/features.js';
import { treeViewExpandOptions } from './tree-view-expand-properties.js';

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
  expansion: {
    props: Object.keys(treeViewExpandOptions),
    load: () => import('./features/expansion.js'),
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

/** Whether an option of the `expansion` part is set. */
export const hasExpansionOption = (host: object): boolean =>
  Object.keys(treeViewExpandOptions).some(
    (name) => (host as Record<string, unknown>)[name] !== undefined,
  );
