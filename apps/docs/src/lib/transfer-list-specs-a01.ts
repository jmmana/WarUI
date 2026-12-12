import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA01: Record<string, TransferSpec> = {
  'TRAN-A01-F01': [
    'Basic Uncontrolled Dual List with Primitive Items',
    'Checking items and pressing the move-right button moves them to the target pane. Moving them back returns them to the source pane. The internal state persists until the user presses Reset or changes the item count.',
  ],
  'TRAN-A01-F02': [
    'Initial Target Values (defaultValue)',
    'Changing the defaultValue editor has no effect until the user presses Remount. Calling reset() restores the target pane to the defaultValue that was captured at mount.',
  ],
  'TRAN-A01-F03': [
    'Controlled Mode with value and onValueChange',
    "With 'Apply changes' on, moves update the JSON panel and the panes. With it off, items snap back because value is unchanged. Editing the JSON directly moves items between the panes.",
  ],
  'TRAN-A01-F04': [
    'Two-Way Binding of Checked (Selected) Keys',
    'Clicking checkboxes updates the JSON view. The external buttons update the checkboxes in the panes. After a move, the moved keys are removed from the checked set by default.',
  ],
  'TRAN-A01-F05': [
    'Object Items with Default Field Conventions',
    'Labels render from `label` and secondary text renders from `description`. Disabled items cannot be checked or moved, but they still count toward totals.',
  ],
  'TRAN-A01-F06': [
    'Key and Label Accessor Functions',
    'Changing the label format re-renders labels while membership stays the same. Changing the key strategy re-maps the value keys shown in the viewer, and the demo explains that persisted values depend on the key strategy.',
  ],
  'TRAN-A01-F07': [
    'Declarative Custom Field Mapping',
    'Editing a mapping re-resolves the items immediately. An invalid mapping shows a dev-mode warning banner in the demo. When accessors are enabled, they take precedence over fieldNames.',
  ],
  'TRAN-A01-F08': [
    'Primitive Items and Key Type Fidelity',
    "In strict mode, '2' does not match 2 and a dev warning appears. In 'string' mode, keys are compared via String(), item 2 is placed in the target pane, and a duplicate warning appears for 3/'3'.",
  ],
  'TRAN-A01-F09': [
    'Change Event with Moved-Item Delta and Direction',
    "Each transfer appends a log entry showing direction ('toTarget'/'toSource'), movedKeys in their original order, and the trigger ('button', 'doubleClick', 'keyboard', 'api').",
  ],
  'TRAN-A01-F10': [
    'Cancelable Transfers via beforeTransfer',
    "Attempts to move 'owner' out are filtered and show a toast. When latency is set, the panes show a pending state and the move applies only after the promise resolves. A rejection leaves the state unchanged.",
  ],
  'TRAN-A01-F11': [
    'Target Ordering Policy',
    "With 'append', moving C after E gives [E,B,C]. With 'source', the displayed order and value are [B,C,E]. With 'value', the order follows the array as given and new keys are appended.",
  ],
  'TRAN-A01-F12': [
    'Value Format: Keys or Full Items',
    'Switching the format changes the JSON viewer between key arrays and object arrays. Items in value are matched to data by key, not by reference.',
  ],
  'TRAN-A01-F13': [
    'Imperative Model API',
    "Each button calls its method and prints the return value. moveKeys emits onValueChange with source 'api'. In controlled mode, setValue logs a warning and only emits onValueChange.",
  ],
  'TRAN-A01-F14': [
    'Stable Identity Across Data Refreshes',
    'After a refresh, checked items stay checked, the focused option keeps focus, and updated labels are shown. No onValueChange fires because membership did not change.',
  ],
  'TRAN-A01-F15': [
    'Missing and Removed Key Policy',
    "With 'retain', value keeps 'zz' and it is not shown. With 'prune', onValueChange fires removing 'zz' once data has loaded. With 'placeholder', the target pane shows a 'Unknown item (zz)' row that can be removed.",
  ],
  'TRAN-A01-F16': [
    'Duplicate Key Detection and Diagnostics',
    "The first 'k4' renders and the second is skipped. onDataError logs {type:'duplicateKey', keys:['k4']}. Production mode suppresses console warnings but still fires the event.",
  ],
  'TRAN-A01-F17': [
    'Multiple Target Lists (One-to-Many Buckets)',
    'Each bucket renders as its own pane. Move buttons and a destination selector send checked source items to the chosen bucket. Value is a record keyed by bucket id.',
  ],
  'TRAN-A01-F18': [
    'Bucket-Aware Change Events (from/to)',
    "With direct moves enabled, moving t1 from sprint to next logs {from:'sprint', to:'next', movedKeys:['t1']}. With direct moves disabled, items must return to the source pane first.",
  ],
  'TRAN-A01-F19': [
    'Shared Membership Across Buckets',
    "In 'shared' mode, moving to a bucket copies the item. The source pane badge shows the count of buckets the item is in. Removing the item from one bucket does not affect the others.",
  ],
  'TRAN-A01-F20': [
    'Native Form Integration and Two-Way Form Binding',
    'Submit shows the serialized FormData. With required on and an empty target, submission is blocked and a validation message appears. Reset restores the defaultValue membership.',
  ],
};
