import { type WarDropdownItem } from '../dropdown/war-dropdown.js';

export interface WarContextMenuItem extends WarDropdownItem {
  /** Runs when the item is chosen, with the data of the right-clicked target. */
  action?: (context: unknown) => unknown;
  /** Reverses `action`; an Undo item is offered afterwards. */
  undo?: (context: unknown) => unknown;
  /** Loads the submenu the first time it opens. */
  load?: () => Promise<readonly WarContextMenuItem[]>;
  hidden?: boolean;
  children?: readonly WarContextMenuItem[];
}
