import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA08: Record<string, TransferSpec> = {
  'TRAN-A08-F01': [
    'Listbox semantics with multi-select',
    'When selectionMode is multiple, both listboxes expose aria-multiselectable=true and every option exposes aria-selected=true or false. When it is single, aria-multiselectable is removed. The tree panel updates live as items are selected or m',
    { props: { selectionMode: 'multiple' } },
  ],
  'TRAN-A08-F02': [
    'Labelled lists and transfer buttons',
    'Editing a title updates the listbox name and every button name that mentions it, immediately. When showButtonText is on, the visible text and the accessible name match, which satisfies WCAG 2.5.3 Label in Name.',
    {
      props: {
        sourceLabel: 'Permission pool',
        targetLabel: 'Granted permissions',
        showMoveAll: true,
      },
    },
  ],
  'TRAN-A08-F03': [
    'Roving tabindex and tab order',
    'Pressing Tab from the input above the component focuses one option in the source list. Each further Tab moves to the next composite stop. With focusMemory on, returning to a list restores the last focused option. With it off, focus goes to ',
    {
      props: {
        showMoveAll: true,
        initialFocus: 'selected',
        focusMemory: true,
        defaultSelectedKeys: { source: ['share'] },
      },
    },
  ],
  'TRAN-A08-F04': [
    'Arrow, Home/End and page navigation',
    'Arrow keys move focus and scroll the focused item into view. When wrapFocus is off, focus stops at the ends. When it is on, Down on the last item moves to the first. Turning on selectionFollowsFocus makes moving focus select the item and cl',
    { props: { wrapFocus: true, selectionFollowsFocus: true, navPageSize: 3 } },
  ],
  'TRAN-A08-F05': [
    'Keyboard multi-selection model',
    'Each key combination updates the selection, aria-selected and the visible counter. Ctrl/Cmd+A toggles between selecting all and clearing the selection. In single mode, Space replaces the current selection.',
    {
      props: {
        selectionMode: 'multiple',
        defaultSelectedKeys: { source: ['read', 'write'] },
      },
    },
  ],
  'TRAN-A08-F06': [
    'Type-ahead item search',
    'Typing quickly builds a buffer and focuses the first match after the current item. Repeating a single character cycles through items that start with it. When nothing matches, focus stays where it is and no error is thrown.',
    { props: { typeAhead: true, typeAheadTimeout: 600 } },
  ],
  'TRAN-A08-F07': [
    'Transfer keyboard shortcuts',
    'Pressing Enter in the source list moves the selected items to the target. Pressing it in the target list moves them back. When the veto is active, nothing moves and the veto reason is announced. Remapped keys take effect immediately and the',
    { props: { transferOnEnter: true, keyboardShortcuts: true } },
  ],
  'TRAN-A08-F08': [
    'Focus management after transfer',
    "Each strategy places focus as documented. A transfer triggered from a button keeps focus on that button under 'trigger'. When the button becomes disabled because its list is empty, focus moves to the nearest enabled control, never to docume",
    { props: { transferOnEnter: true, focusAfterTransfer: 'origin-next' } },
  ],
  'TRAN-A08-F09': [
    'Live-region announcements of moves and counts',
    'Each transfer produces exactly one announcement in the transcript and the live region. Detailed mode lists the item names for small moves. Rapid repeated transfers are debounced into a single combined announcement.',
    { props: { announceCounts: true, announcementPoliteness: 'polite' } },
  ],
  'TRAN-A08-F10': [
    'Visible, high-visibility focus indicator',
    'The ring is shown on keyboard focus. With focusVisibleOnly on, it is hidden on mouse click. The contrast readout warns when the chosen colour falls below 3:1 against the adjacent colours. A focused and selected item shows both the selection',
    { props: { focusVisibleOnly: true } },
  ],
  'TRAN-A08-F11': [
    'WCAG 2.2 target sizes and density modes',
    'In every density mode the overlay shows each target as at least 24\u00d724 px or properly spaced. With a coarse pointer, the comfortable size of 44 px is applied automatically.',
    { props: { density: 'compact', minTargetSize: 24 } },
  ],
  'TRAN-A08-F12': [
    'Accessible disabled items and buttons',
    'Locked items can still be reached with the arrow keys, if configured, but Space and Enter do nothing and the reason is announced. Buttons enable as soon as a movable item is selected.',
    {
      props: {
        isItemDisabled: (item: unknown) => item === 'audit',
        focusableWhenDisabled: true,
      },
    },
  ],
  'TRAN-A08-F13': [
    'Forced-colors and high-contrast support',
    'Under forced colors, selected items show the Highlight/HighlightText system colours plus a visible checkmark. Focus uses a ring in the Highlight colour. Icons inherit currentColor. With prefers-contrast: more, borders thicken and subtle tin',
    { props: { prefersContrast: 'more' } },
  ],
  'TRAN-A08-F14': [
    'Reduced motion',
    'With reduced motion active, transfers complete instantly with no transform animation, scrolling is instant, and moved items get a static 2-second outline instead of a flash.',
    {
      props: {
        reducedMotion: 'system',
        highlightMoved: true,
        animationDuration: 150,
      },
    },
  ],
  'TRAN-A08-F15': [
    'Single-pointer alternatives to drag and drop',
    "Every transfer that can be done by dragging can also be done with single taps or clicks. Per-item buttons have names such as 'Move Apple to Chosen'. Visibility on hover also applies on keyboard focus within the row.",
    { props: { itemMoveButton: true, doubleClickToMove: true } },
  ],
  'TRAN-A08-F16': [
    'Accessible filter fields with result counts',
    "Typing filters the list and, after the debounce, announces 'N results'. Down Arrow focuses the first visible option. Escape clears the filter text and keeps focus in the field.",
    {
      props: {
        filterable: true,
        filterLabel: 'Find in {title}',
        filterPlaceholder: 'Type to filter',
      },
    },
  ],
  'TRAN-A08-F17': [
    'Grouped options with accessible headings',
    'Arrow keys move across group boundaries continuously. Headings are not focusable stops unless the groups are collapsible. Moving a whole group announces the group name and item count.',
    {
      items: transferPeople,
      props: { groupBy: 'description', collapsibleGroups: true },
    },
  ],
  'TRAN-A08-F18': [
    'Accessible reordering within the target list',
    'Alt+Up and Alt+Down move the focused item, and focus stays on it. The position is announced after each move. The buttons disable at the boundaries.',
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        reorderable: true,
        reorderShortcuts: true,
      },
    },
  ],
  'TRAN-A08-F19': [
    'Virtualised lists with correct set size and position',
    'Only about 30 DOM rows exist at any time. End, Home and type-ahead reach items that are not currently rendered and focus them after they render. The transfer announcement reports the true counts.',
    {
      items: transferGenerate(5000),
      props: { virtualization: true, itemHeight: 36, listHeight: 220 },
    },
  ],
  'TRAN-A08-F20': [
    'Localised announcements and RTL keyboard mapping',
    "Switching the locale updates every name and announcement live. Polish shows the correct plural forms for 1, 2-4 and 5+ items. RTL mirrors the layout and arrow icons while the button names stay semantic, such as 'Move to Chosen'.",
    {
      props: {
        locale: 'es',
        dir: 'rtl',
        messages: { moveToTarget: 'Mover seleccionados a {title}' },
      },
    },
  ],
  'TRAN-A08-F21': [
    'Screen reader and mobile assistive technology verification matrix',
    'Each scenario lists the steps, the gestures or keys to use, and the expected speech for the chosen AT. On touch screen readers, selection uses double-tap and transfer uses the labelled buttons. No function requires a keyboard-only shortcut.',
    { props: { showMoveAll: true } },
  ],
};
