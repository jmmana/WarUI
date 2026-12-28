/** The options of the reset and revert actions. */
import { PropertyGridForwardedApi } from './forwarded-api.js';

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
}
