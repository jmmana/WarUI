import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA04: Record<string, TransferSpec> = {
  'TRAN-A04-F01': [
    'Drag a single item between source and target lists',
    'Dragging a source item over the target list highlights the target list as a valid drop zone. Releasing the item moves it to the end of the target list and removes it from the source list. In copy mode, the item stays in the source list and ',
    { props: { transferMode: 'copy' } },
  ],
  'TRAN-A04-F02': [
    'Reorder items within the target list by dragging',
    'Dragging a target item vertically shifts the neighbouring items to open a gap. Releasing the item commits the new order, and the JSON panel updates. Items dragged in from the source list land at the pointer position when dropPosition is at-',
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        dropPosition: 'at-pointer',
      },
    },
  ],
  'TRAN-A04-F03': [
    'Reorder scope configuration (source, target, both, none)',
    "Only the lists included in the scope show reorder gaps during a drag. When 'keep source alphabetical' is on, items returning to the source list snap into alphabetical position, and source reorder is disabled even if the scope includes the s",
    {
      props: { defaultValue: ['read', 'write', 'delete'], reorderable: 'both' },
    },
  ],
  'TRAN-A04-F04': [
    'Move up / move down buttons',
    "Clicking 'Move up' swaps the selected item with the item above it, and the selection follows the item. The button is disabled when the selection is at the top, and the down button is disabled at the bottom. With several non-adjacent items s",
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        showMoveButtons: true,
      },
    },
  ],
  'TRAN-A04-F05': [
    'Move to top / move to bottom buttons',
    "Clicking 'Move to top' places items 25 and 31 at indices 0 and 1 in their original relative order. The list scrolls so that the moved items are visible. The top and bottom buttons are disabled when the selection already sits as a contiguous",
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        showMoveButtons: true,
        moveButtons: { showEdge: true },
      },
    },
  ],
  'TRAN-A04-F06': [
    'Drop indicators (line, placeholder, highlight)',
    'The line style draws a 2px bar at the computed index. The placeholder style opens a gap the size of the dragged item. The list-highlight style outlines the whole drop list. Over a forbidden position, the indicator switches to the invalid st',
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        dropIndicator: 'placeholder',
      },
    },
  ],
  'TRAN-A04-F07': [
    'Multi-item drag with count badge',
    "Dragging item 5 lifts all 4 selected items, and the preview shows a stacked card with the badge '4'. On drop, all 4 are inserted as a contiguous block at the drop index. Dragging an unselected item drags only that item and leaves the select",
    {
      props: {
        multiDrag: true,
        defaultSelectedKeys: { source: ['read', 'share'] },
      },
    },
  ],
  'TRAN-A04-F08': [
    'Drag handles and custom drag preview',
    'With the handle enabled, a drag can start only from the grip icon, and clicking the switch never starts one. The preview changes to match the selected template and follows the pointer with the configured offset.',
    { props: { dragHandle: true } },
  ],
  'TRAN-A04-F09': [
    'Auto-scroll during drag',
    'Holding the dragged item within edgeSize of the bottom edge scrolls the list. The speed increases with proximity up to maxSpeed and stops when the pointer leaves the zone or the end is reached. The drop indicator keeps tracking the item und',
    { props: { autoScroll: { edgeSize: 40, maxSpeed: 20 } } },
  ],
  'TRAN-A04-F10': [
    'Drag cancel and pointer thresholds',
    "Pressing Escape during a drag removes the indicator, and the preview animates back to its origin. No data changes, and onDragCancel fires with reason 'escape'. Small pointer jitter below the threshold acts as a click.",
    { props: { dragThreshold: 12, cancelOnEscape: true } },
  ],
  'TRAN-A04-F11': [
    'Keyboard alternative for every drag action',
    "In grab mode, the focused item shows a 'grabbed' style. Arrow Up and Down move it within the list. Arrow Left and Right move it between lists, mirrored in right-to-left layouts. Space drops the item and Escape cancels the move. The shortcut",
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        keyboardDrag: { enabled: true, grabKey: 'Alt+Space' },
      },
    },
  ],
  'TRAN-A04-F12': [
    'Screen reader announcements for drag operations',
    'Each drag phase produces the localised text in the mirror and in the hidden live region. dragOver announcements are throttled so that they do not flood the region.',
    { props: { announcements: { dragStart: 'Lifted {label}' } } },
  ],
  'TRAN-A04-F13': [
    'Touch drag with long-press activation',
    'Pressing and holding without moving beyond the tolerance shows a progress ring, then the item lifts and a drag begins. Moving beyond the tolerance before the delay ends scrolls the list instead.',
    { props: { touch: { activationDelay: 400, tolerance: 8, haptics: true } } },
  ],
  'TRAN-A04-F14': [
    'Pen and pointer-type configuration',
    'onDragStart reports pointerType. Disabling a type means pointer input of that type never starts a drag, while the buttons and keyboard still work.',
    { props: { pointerTypes: { mouse: true, pen: false, touch: true } } },
  ],
  'TRAN-A04-F15': [
    'Configurable drop rules',
    "Hovering a contractor over the target list shows the invalid indicator with the tooltip 'Contractors cannot be admins'. Dropping does nothing, and onDropRejected fires. A multi-item drag that would exceed the limit is rejected as a whole by",
    {
      props: {
        maxTargetItems: 3,
        canDrop: (c: { items: unknown[] }) =>
          c.items.length > 2
            ? { allowed: false, reason: 'Too many at once' }
            : true,
      },
    },
  ],
  'TRAN-A04-F16': [
    'Locked and pinned items',
    'Locked items cannot be dragged, and other items flow around them on reorder. Pinned items stay at their edge. Move to top places items just after the pinned block.',
    {
      items: transferPeople.map((p) => ({ ...p, pinned: p.key === 'ana' })),
      props: { defaultValue: ['ana', 'ben'] },
    },
  ],
  'TRAN-A04-F17': [
    'Cancelable and async drop validation lifecycle',
    'In pessimistic mode, the item shows a pending spinner at the drop index and commits only after approval. In optimistic mode, the item commits immediately and reverts if the check is rejected. A timeline shows the event order.',
    {
      props: {
        onBeforeDrop: () =>
          new Promise((resolve) => setTimeout(() => resolve(true), 500)),
        pendingIndicator: true,
      },
    },
  ],
  'TRAN-A04-F18': [
    'Cross-component drag via shared group',
    "Items drag freely between the instances in the 'tickets' group, with indicators and rules applied. The 'other' instance shows no drop affordance. The keyboard shortcut 'Move to\u2026' offers the group members as destinations.",
    { props: { dragGroup: 'shared-demo' } },
  ],
  'TRAN-A04-F19': [
    'Programmatic move API with controlled order',
    'API calls update the lists and fire the same events as user moves. In controlled mode, the component renders the order that the app passes in, and onOrderChange proposes changes that the app must accept.',
    {
      props: {
        defaultValue: ['read', 'write', 'delete'],
        showMoveButtons: true,
      },
    },
  ],
  'TRAN-A04-F20': [
    'Drag-and-drop in virtualized large lists',
    'Dragging with auto-scroll stays smooth. The drop index is correct even though the original row was unmounted, and multi-drag works across selections that are out of view.',
    { items: transferGenerate(500), props: { defaultValue: ['k1', 'k2'] } },
  ],
  'TRAN-A04-F21': [
    'Fully disable-able drag-and-drop layer',
    'Turning off the master toggle removes the handles, cursors and listeners. The listener panel drops to zero drag-related listeners, while the transfer and move buttons still work. The docs show that importing the core without the DnD module ',
    {
      props: {
        dragDrop: { enabled: false },
        showMoveButtons: true,
        defaultValue: ['read', 'write'],
      },
    },
  ],
};
