/**
 * Integration recipes (A13): a two-axis table, a combobox listbox and a tree,
 * all built on the headless core and free of any framework.
 */

export {
  type WarVirtualGrid,
  type WarVirtualGridAria,
  type WarVirtualGridCell,
  type WarVirtualGridOptions,
  createWarVirtualGrid,
} from './virtual-scroller-recipes-grid.js';
export {
  type WarVirtualListbox,
  type WarVirtualListboxOption,
  type WarVirtualListboxOptions,
  createWarVirtualListbox,
} from './virtual-scroller-recipes-listbox.js';
export {
  type WarFlatTreeNode,
  type WarTreeNode,
  type WarVirtualTree,
  type WarVirtualTreeOptions,
  createWarVirtualTree,
  flattenWarTreeVisible,
} from './virtual-scroller-recipes-tree.js';
export {
  type WarConformanceScenario,
  type WarParityRow,
  compareWarAdapters,
  warConformanceScenarios,
  warParityMatrix,
  warRangeKey,
} from './virtual-scroller-recipes-parity.js';
