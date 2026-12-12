import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA07: Record<string, TransferSpec> = {
  'TRAN-A07-F01': [
    'Native Form Participation via Name and Hidden Inputs',
    "Submitting prints one 'permissions' entry per target item to the payload panel, in target order. Moving items between lists updates the payload on the next submit. Changing `name` changes the key used in the payload.",
    { props: { name: 'perms', defaultValue: ['write', 'read'] } },
  ],
  'TRAN-A07-F02': [
    'Configurable Value Serialization Formats',
    'Changing the mode immediately changes the previewed FormData entries. JSON modes produce exactly one entry with a valid JSON string. Custom mode uses a sample serializer shown in the source tab.',
    {
      props: {
        name: 'perms',
        defaultValue: ['read', 'write'],
        serializeMode: 'delimited',
        delimiter: ';',
      },
    },
  ],
  'TRAN-A07-F03': [
    'Required Validation',
    'Submitting while the target list is empty is blocked. The component shows its error state and focus moves to it. Moving one item across clears the error. With novalidate on, the form submits regardless.',
    { props: { required: true, name: 'perms', showErrorsWhen: 'always' } },
  ],
  'TRAN-A07-F04': [
    'Min and Max Item Count Validation',
    "With 'block', the move button is disabled once the target list holds 5 items, and a bulk move that would exceed 5 is rejected with a message. With 'allow-and-flag', the move succeeds and the rangeOverflow error appears. Fewer than 3 items s",
    {
      props: {
        minItems: 2,
        maxItems: 3,
        name: 'perms',
        showErrorsWhen: 'always',
      },
    },
  ],
  'TRAN-A07-F05': [
    'Error Messaging, Custom Messages and Localization',
    'Switching locale changes the error text immediately, and Arabic renders right-to-left. Edited messages override the defaults, with {min}, {max} and {count} placeholders interpolated. The custom template replaces the default markup.',
    {
      props: {
        minItems: 2,
        name: 'perms',
        showErrorsWhen: 'always',
        messages: { minItemsError: 'Need {min} of {label}, have {count}' },
      },
    },
  ],
  'TRAN-A07-F06': [
    'Custom Synchronous and Asynchronous Validators',
    "Moving users shows a spinner and the 'Checking\u2026' state, then the result. Fast consecutive moves trigger only one request after the debounce. A forced failure shows a 'Validation could not complete' error, and the form stays invalid until a ",
    {
      props: {
        validators: [
          (c: { count: number }) => (c.count > 2 ? 'Too many' : null),
        ],
        asyncValidators: [
          (c: { count: number }) =>
            new Promise((r) =>
              setTimeout(() => r(c.count === 1 ? 'Already taken' : null), 300),
            ),
        ],
        asyncDebounce: 100,
        showErrorsWhen: 'always',
      },
    },
  ],
  'TRAN-A07-F07': [
    'Validation Timing Strategies',
    "With 'touchedOrSubmitted', no error shows at first. Tabbing into the component and away reveals the error. After a failed submit, errors update live on every change.",
    { props: { required: true, validateOn: 'blur' } },
  ],
  'TRAN-A07-F08': [
    'Dirty, Touched and Pristine State Tracking',
    "Moving one item sets dirty=true. Moving it back sets dirty=false in 'set' mode. In 'ordered' mode, reordering alone makes the component dirty. 'Leave page' shows a confirm prompt only while dirty.",
    { props: { defaultValue: ['read'], initialValue: ['read'] } },
  ],
  'TRAN-A07-F09': [
    'Reset to Initial State',
    'Reset restores the original target items in their original order and clears the selected scopes. A native form reset behaves the same. If beforereset is cancelled, nothing changes.',
    { props: { defaultValue: ['read'], resetScope: 'all' } },
  ],
  'TRAN-A07-F10': [
    'Disabled and Read-only States in Form Context',
    'With the fieldset disabled, the component looks disabled and is omitted from the payload. In readonly mode the user can scroll, search and focus items, the move buttons are inert, and the payload still includes the values.',
    { props: { readOnly: true, defaultValue: ['read'] } },
  ],
  'TRAN-A07-F11': [
    'Angular Forms Integration (Reactive and Template-Driven)',
    "Transfers update the control value and status. control.setValue moves the items in the UI without marking the control dirty. Disabling the control disables the component. The component's built-in min/max errors appear in control.errors.",
    {
      props: {
        required: true,
        minItems: 2,
        maxItems: 3,
        maxBehavior: 'allow',
        showErrorsWhen: 'always',
      },
    },
  ],
  'TRAN-A07-F12': [
    'React Hook Form Integration',
    "A failed submit focuses the component (through ref.focus) and shows the resolver's message. setValue updates the UI. reset restores the default values and clears isDirty.",
    { props: { onValueChange: (value: unknown) => console.info(value) } },
  ],
  'TRAN-A07-F13': [
    'Vue v-model Integration',
    'Transfers update selectedTags. External mutation updates the lists. With the lazy modifier, updates arrive only on blur. The search ref mirrors the search box both ways.',
    { props: { searchable: true } },
  ],
  'TRAN-A07-F14': [
    'Framework-Agnostic Form Library Contract',
    "Each tab produces an identical event sequence for the same user actions. The log confirms that 'input' fires during a drag-in-progress preview and 'change' fires on commit.",
    { props: { name: 'perms' } },
  ],
  'TRAN-A07-F15': [
    'Undo/Redo History for Transfers',
    "Each action adds an entry, for example 'Moved 3 to Selected'. Undo restores the exact previous distribution and order. Redo reapplies it. A new action after an undo discards the redo branch.",
    { props: { history: true, showHistoryControls: true } },
  ],
  'TRAN-A07-F16': [
    'History Limits, Grouping and Labels',
    'With the transaction on, the preset appears as one entry. Clicking quickly within coalesceMs merges single-item moves. Going past maxHistory drops the oldest entries.',
    {
      props: {
        history: true,
        maxHistory: 5,
        coalesceMs: 400,
        showHistoryControls: true,
      },
    },
  ],
  'TRAN-A07-F17': [
    'Save and Restore Transfer State Locally',
    "After transfers, 'Simulate reload' brings back the same target items and checked items. clearState followed by a reload returns to the defaults.",
    { props: { stateKey: 'war-tl-demo', persist: true, searchable: true } },
  ],
  'TRAN-A07-F18': [
    'Persist Search, Sort and Scroll Positions',
    "After 'back', the search text, sort indicator and the top visible item in each list match the earlier state, even when row heights vary.",
    {
      props: {
        stateKey: 'war-tl-demo-scroll',
        persist: true,
        scrollAnchor: 'key',
        restoreScroll: true,
      },
    },
  ],
  'TRAN-A07-F19': [
    'Pluggable Storage Adapter',
    'Switching adapters changes where the state lives, and the URL adapter updates the query string. The async adapter shows a brief loading skeleton before restore. An adapter failure falls back to the defaults and an error notice appears.',
    {
      props: {
        stateKey: 'war-tl-async',
        persist: true,
        storage: {
          get: (k: string) =>
            new Promise((r) =>
              setTimeout(() => r(globalThis.sessionStorage.getItem(k)), 400),
            ),
          set: (k: string, v: string) =>
            Promise.resolve(globalThis.sessionStorage.setItem(k, v)),
          remove: (k: string) =>
            Promise.resolve(globalThis.sessionStorage.removeItem(k)),
        },
      },
    },
  ],
  'TRAN-A07-F20': [
    'State Versioning, Migration and Stale Item Reconciliation',
    "With migrate on, the old IDs map to the new ones and the deleted items are dropped, with a notice listing them. 'reject-all' ignores the snapshot. With restoreValidation on, a restored state that violates maxItems is flagged.",
    {
      props: {
        stateKey: 'war-tl-versioned',
        persist: true,
        stateVersion: 2,
        migrate: (d: Record<string, unknown>) => d,
        reconcile: 'drop',
        restoreValidation: true,
      },
    },
  ],
  'TRAN-A07-F21': [
    'Privacy Controls and Persisted State Lifecycle',
    'With storeKeysOnly on, the viewer shows only IDs and no labels. Advancing past the TTL and reloading restores the defaults. With clearOnSubmit on, a successful submit empties the storage. The transform toggle shows encoded content.',
    {
      props: {
        stateKey: 'war-tl-private',
        persist: true,
        stateTtl: 3600000,
        storeKeysOnly: true,
        clearOnSubmit: true,
      },
    },
  ],
};
