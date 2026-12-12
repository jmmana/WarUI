import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA02: Record<string, TransferSpec> = {
  'TRAN-A02-F01': [
    'Checkbox Selection in Both Lists',
    "Clicking a checkbox toggles that item's selection and updates the readout for the matching list only. Turning checkboxes off hides them but keeps the current selection visible through row highlighting.",
  ],
  'TRAN-A02-F02': [
    'Row Click Selection and Selection Modes',
    'In multiple mode a plain click on a row toggles that row. In single mode a click selects only the clicked row and clears all others in that list. In none mode clicks do nothing and the transfer buttons that depend on selection are disabled.',
  ],
  'TRAN-A02-F03': [
    'Ctrl/Cmd Toggle Multi-Select',
    'In replace mode a plain click leaves only the clicked row selected. Ctrl/Cmd+click toggles a single row and keeps the others. In toggle mode the modifier has no extra effect.',
  ],
  'TRAN-A02-F04': [
    'Shift-Click Range Selection',
    'Click row 10, then Shift+click row 35, and rows 10-35 become selected. With a filter active, the range includes only the visible (filtered) rows between the two.',
  ],
  'TRAN-A02-F05': [
    'Select All / None with Indeterminate Header Checkbox',
    'The header checkbox shows indeterminate when some but not all selectable items are selected. Clicking it from indeterminate or unchecked selects all selectable items, and clicking it again clears them. Disabled items are ignored.',
  ],
  'TRAN-A02-F06': [
    'Move Selected Items in Both Directions',
    'Selecting items enables the matching arrow. Clicking it moves those items, updates targetKeys and fires onValueChange. The moved items are deselected or stay selected on the destination side, depending on the toggle.',
  ],
  'TRAN-A02-F07': [
    'Move All Items in Both Directions',
    "'>>' moves 18 items and leaves the 2 disabled ones behind. '<<' returns all movable items. Each button is disabled when its side has nothing movable.",
  ],
  'TRAN-A02-F08': [
    'Move Filtered Items',
    "Typing 'billing' shows 7 items and the button reads 'Move 7 matching'. Clicking it moves those 7 only. In 'auto' the button appears only while a filter is active.",
  ],
  'TRAN-A02-F09': [
    'Double-Click to Transfer',
    "Double-clicking a song moves it. With scope='selection' and the song inside a multi-selection, all selected songs move. When the option is off, a double-click only fires onItemDoubleClick.",
  ],
  'TRAN-A02-F10': [
    'Keyboard Selection and Transfer',
    'Tab enters the source list and the arrows move the focus ring. Space toggles. Ctrl+Right moves the selection to the target, and focus goes to the next remaining item.',
  ],
  'TRAN-A02-F11': [
    'One-Way Transfer Mode',
    "Only the '>' and '>>' buttons are present. Double-clicking in the target does nothing. With showItemRemove, each target row shows an 'x' that returns the item to the source.",
  ],
  'TRAN-A02-F12': [
    'Configurable Button Set',
    'Toggling the checklist adds or removes buttons live. Reordering changes the DOM and tab order. The custom button swaps the contents of the two lists through the public API.',
  ],
  'TRAN-A02-F13': [
    'Button Position and Layout',
    "Changing the position moves the button group. With vertical orientation the arrows rotate to down and up, and the labels change to 'Move down/up' semantics. 'auto' switches at the breakpoint while the slider is dragged.",
  ],
  'TRAN-A02-F14': [
    'Per-Item Disabled State',
    'Disabled rows cannot be checked, are skipped by range and select-all, and never move. Hovering or focusing them shows the reason.',
  ],
  'TRAN-A02-F15': [
    'Per-Item Locked State',
    "Locked items show a lock icon. Moving a selection that includes them moves only the unlocked items, and a notice says '2 locked items stayed'. Move-all also leaves them behind.",
  ],
  'TRAN-A02-F16': [
    'Maximum Target Count',
    "The capacity reads '1 / 3'. Selecting 4 items with 1 already in the target: in 'block' mode the '>' button is disabled with a tooltip, and in 'partial' mode 2 items move in selection order while the rest stay selected and onLimitReached fir",
  ],
  'TRAN-A02-F17': [
    'Minimum Target Count',
    "Removing one owner works. Trying to remove the last one disables '<' with a tooltip. Setting the minimum to 3 shows an 'invalid' badge until a third owner is added.",
  ],
  'TRAN-A02-F18': [
    'Veto-able beforeTransfer Hook',
    "Clicking '<' opens a confirm dialog. Cancel leaves the state unchanged and fires onTransferRejected. 'Allow subset' moves only the even-indexed keys. During the async wait the buttons are disabled and a spinner shows.",
  ],
  'TRAN-A02-F19': [
    'afterTransfer Hook and Transfer Event Log',
    "A transfer logs onBeforeTransfer \u2192 onValueChange \u2192 onSelectionChange \u2192 onAfterTransfer. Undo reverses the move using the payload's movedKeys and direction.",
  ],
  'TRAN-A02-F20': [
    'Programmatic Selection and Transfer API',
    'Each method applies its effect and returns a result object, and the output panel shows it. moveKeys with a locked key returns it in skippedKeys.',
  ],
  'TRAN-A02-F21': [
    'Selection Persistence Across Filtering and Transfers',
    "Changing the filter keeps earlier selections and the header shows '+3 hidden selected'. Moving with 'ask' prompts whether to include the hidden ones. Data refresh keeps selections whose keys still exist.",
  ],
};
