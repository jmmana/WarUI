import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA11: Record<string, TransferSpec> = {
  'TRAN-A11-F01': [
    'Imperative API handle access',
    'After mount, onReady fires once and the badge turns green. The method list shows moveTo, moveAll, select, clear, scrollToItem, focusItem, refresh, getState and setState. After unmount, the handle reports isReady() as false. Calling a method',
    { props: { onReady: (api: unknown) => api } },
  ],
  'TRAN-A11-F02': [
    'moveTo: transfer specific items programmatically',
    'The listed ids move to the target list at the given index, or are appended if no index is set. The returned promise resolves to a TransferResult with moved, skipped and reason fields, shown in a JSON viewer. Ids that are unknown or already ',
    { props: { defaultValue: ['read'] } },
  ],
  'TRAN-A11-F03': [
    'moveAll with filter-aware scope',
    "With scope 'visible', only the items that match the filter move. With scope 'all', every eligible item moves regardless of the filter. Disabled items stay in place unless includeDisabled is on. A single transfer event fires with the full ba",
    { props: { searchable: true } },
  ],
  'TRAN-A11-F04': [
    'select and clear selection methods',
    "Checkboxes update to match the requested mode. Replace mode deselects the others, add mode keeps them and toggle mode flips the given ids. clear removes selection only within the requested scope. The 'Move selected' buttons enable or disabl",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F05': [
    'selectionChange event with typed diff payload',
    'Clicking, range-selecting with Shift, or calling select logs one event per atomic change, with correct added and removed arrays. Re-selecting an already selected item fires nothing.',
    { props: { defaultSelectedKeys: { source: ['read'] } } },
  ],
  'TRAN-A11-F06': [
    'beforeTransfer cancellable and mutable event',
    "With cancellation on, nothing moves and a 'transfer blocked' message appears. Excluded items stay put while the rest move. With a delay, a busy indicator shows on both lists and transfer controls are disabled until the promise settles. A re",
    { props: { transferTimeout: 5000 } },
  ],
  'TRAN-A11-F07': [
    'transfer event with committed result payload',
    'Every completed move appends a mock PATCH entry with the moved ids. A cancelled move from beforeTransfer logs nothing. A drag-and-drop move and a button move produce payloads of the same shape.',
    { props: { defaultValue: ['read'] } },
  ],
  'TRAN-A11-F08': [
    'scrollToItem with alignment options',
    "The correct list scrolls so the item is rendered and positioned according to align. The returned promise resolves once scrolling finishes. If the item is hidden by the current filter, the promise resolves with { scrolled: false, reason: 'fi",
    { props: { virtualization: true, itemHeight: 20, listHeight: 200 } },
  ],
  'TRAN-A11-F09': [
    'focusItem for programmatic keyboard focus',
    "Running focusItem gives the item a visible focus ring and makes it the active roving-tabindex element. Arrow keys continue from there. With 'Focus after transfer' on, the first moved item receives focus after each transfer.",
    { props: { searchable: true } },
  ],
  'TRAN-A11-F10': [
    'refresh to reload data and recompute derived state',
    'After mutation and refresh, renamed items show new labels and deleted items disappear, with their ids dropped from selection. Selection and scroll persist if toggled on. The lists show a loading state during the refetch.',
    { props: { defaultValue: ['write'] } },
  ],
  'TRAN-A11-F11': [
    'getState and setState serializable snapshots',
    'Snapshot captures the current state into the editor. After the user changes things, Restore puts everything back in one render. Invalid JSON or unknown keys show validation errors without changing the state. A stateChange event fires unless',
    { props: { searchable: true, stateVersion: 1 } },
  ],
  'TRAN-A11-F12': [
    'search event with debounced typed payload',
    "Typing fires one search event after the debounce window. Applying a query through setState updates the input and fires with source 'api'. In server-side mode, matchCount is null and the list shows a loading state until refresh.",
    { props: { searchable: true, searchDebounce: 150 } },
  ],
  'TRAN-A11-F13': [
    'sort event and programmatic sort control',
    "The list reorders and a sort event logs the payload. A manual reorder afterwards clears the sort indicator to 'custom'. The natural comparator orders 'Item 2' before 'Item 10'.",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F14': [
    'dragStart and dragEnd lifecycle events',
    "Starting a drag logs dragStart with the selected items, and the indicator shows 'dragging'. Dropping logs dragEnd with outcome 'dropped' followed by a transfer or reorder event. Pressing Escape logs outcome 'cancelled'. With blocking on, lo",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F15': [
    'reorder event for within-list ordering',
    "Dragging or using Alt+Arrow to reorder logs a reorder event with the updated order. The beforeReorder veto keeps the first item pinned. moveWithin produces the same event with source 'api'.",
    { props: { defaultValue: ['read', 'write', 'delete'], reorderable: true } },
  ],
  'TRAN-A11-F16': [
    'Event subscription API: on, off and once',
    "Turning opt-in on starts logging events, and turning it off stops logging immediately. The 'once' button logs only the next transfer. The wildcard logger shows every event with its name.",
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F17': [
    'Transactions and promise-based method results',
    'With a transaction, the timeline shows transactionStart, the individual events, one stateChange and transactionEnd, with a single repaint. Without it, multiple stateChange events appear. If the transaction throws, all changes roll back and ',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F18': [
    'Headless transfer-list hook and state primitive',
    'Both UIs behave identically for transfer, select, search and events. The raw state panel updates live. Switching mode preserves state through getState and setState.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F19': [
    'Accessible prop getters for headless UIs',
    'With the getters on, keyboard navigation, selection and announcements work and the audit passes. With them off, the audit reports missing roles and focus issues, showing why they exist. Consumer handlers passed to the getters are chained ra',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F20': [
    'Plugin system with lifecycle hooks',
    'Enabling UndoRedo adds undo and redo buttons through a slot, and Ctrl+Z reverts the last transfer. Enabling PersistLocal keeps state across a demo reload. Disabling a plugin calls teardown and removes its UI and listeners cleanly.',
    { props: { showMoveAll: true } },
  ],
  'TRAN-A11-F21': [
    'Transfer pipeline middleware extension points',
    'Restricted items are blocked at the validate stage and the reason appears in the visualizer. Moved items gain an auditedAt meta field shown in the item tooltip. Changing the middleware order changes the result as documented (for example, st',
    { props: { transferTimeout: 10000 } },
  ],
};
