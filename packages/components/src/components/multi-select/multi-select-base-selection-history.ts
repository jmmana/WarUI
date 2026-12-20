import { getMultiSelectHost } from './multi-select-host.js';
import { undo, redo, canUndo, canRedo } from './multi-select-selection-history.js';
import { MultiSelectBaseSelection } from './multi-select-base-selection.js';

export class MultiSelectBaseSelectionHistory extends MultiSelectBaseSelection {
  /** Restores the previous selection. */
  undo(): boolean { return undo(getMultiSelectHost(this)); }

  redo(): boolean { return redo(getMultiSelectHost(this)); }

  get canUndo(): boolean { return canUndo(getMultiSelectHost(this)); }

  get canRedo(): boolean { return canRedo(getMultiSelectHost(this)); }
}
