import { getMultiSelectHost } from './multi-select-host.js';
import { extendRange, applyRange } from './multi-select-selection-range.js';
import { selectRange } from './multi-select-selection-range.js';
import { MultiSelectBaseSelectionHistory } from './multi-select-base-selection-history.js';

export class MultiSelectBaseSelectionRange extends MultiSelectBaseSelectionHistory {
  /** Shift+Arrow: moves and sets each option reached to the anchor's state (A12-F12). */
  private extendRange(direction: 1 | -1): void { extendRange(getMultiSelectHost(this), direction); }

  private applyRange(from: number, to: number, state: boolean): void { applyRange(getMultiSelectHost(this), from, to, state); }

  /** Selects the contiguous results between two indexes, rendered or not (F20). */
  selectRange(from: number, to: number): boolean { return selectRange(getMultiSelectHost(this), from, to); }
}
