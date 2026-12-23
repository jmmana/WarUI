import { getMultiSelectHost } from './multi-select-host.js';
import { MultiSelectBaseSelectionRange } from './multi-select-base-selection-range.js';

export class MultiSelectBaseState extends MultiSelectBaseSelectionRange {
  private disabledAt = (i: number): boolean => !!getMultiSelectHost(this).results[i]?.disabled;
}
