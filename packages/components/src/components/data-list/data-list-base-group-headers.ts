import { DataListBaseFiltersChips } from './data-list-base-filters-chips.js';
import { jumpToLetter } from './data-list-group-headers.js';
import { getDataListHost } from './data-list-host.js';

export class DataListBaseGroupHeaders extends DataListBaseFiltersChips {

  /** Scrolls to the first group whose label starts with the letter. */
  jumpToLetter(letter: string): boolean { return jumpToLetter(getDataListHost(this), letter); }
}
