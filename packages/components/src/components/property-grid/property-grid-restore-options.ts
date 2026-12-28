/** The options of the reset and revert actions. */
import { PropertyGridForwardedApi } from './forwarded-api.js';
import type {
  WarPropertyModifiedFilter,
  WarPropertyResetAll,
} from './reset-types.js';

export abstract class PropertyGridRestoreOptions extends PropertyGridForwardedApi {
  /**
   * The reset button of a row. Unset, a changed row has it. Set, it goes to
   * the declared default and only rows away from it have it: `hover` shows it
   * on the hovered or focused row, `never` leaves the menu and the key.
   */
  declare showResetButton: 'hover' | 'always' | 'never' | undefined;
  /** A button on each dirty row that puts its original value back. */
  declare showRevertButton: boolean | undefined;
  /** Resets the focused row: `Control+Shift+Backspace`; `false` turns it off. */
  declare resetShortcut: string | false | undefined;
  /** `resetAll` and its toolbar button ask first, in a dialog or with this. */
  declare confirmReset: WarPropertyResetAll['confirm'];
  /** Shows only the rows that changed, with their parents. */
  declare modifiedFilter: WarPropertyModifiedFilter | undefined;
  /** Headings count their changed properties and offer to reset them. */
  declare showCategoryBadges: boolean | undefined;
  /** What the badge counts: `nonDefault` (the default), `dirty` or `both`. */
  declare categoryBadgeMode: 'nonDefault' | 'dirty' | 'both' | undefined;
}
