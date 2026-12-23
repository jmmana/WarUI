import { getMultiSelectHost } from './multi-select-host.js';
import { selectRange } from './multi-select-selection-range.js';
import { MultiSelectBaseSelectionHistory } from './multi-select-base-selection-history.js';

export class MultiSelectBaseSelectionRange extends MultiSelectBaseSelectionHistory {

  /** Selects the contiguous results between two indexes, rendered or not (F20). */
  selectRange(from: number, to: number): boolean { return selectRange(getMultiSelectHost(this), from, to); }
}
