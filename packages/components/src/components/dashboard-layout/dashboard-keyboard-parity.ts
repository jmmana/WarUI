/** Every layout action with its pointer path and its keyboard path. */
export const DASHBOARD_KEYBOARD_PARITY: readonly {
  action: string;
  pointer: string;
  keyboard: string;
}[] = [
  {
    action: 'focus a panel',
    pointer: 'click',
    keyboard: 'Tab, then arrows, Home, End',
  },
  {
    action: 'switch edit mode',
    pointer: 'the toggle button',
    keyboard: 'Control+Alt+E',
  },
  {
    action: 'move a panel',
    pointer: 'drag the header or grip',
    keyboard: 'Enter, arrows, Enter; menu: Move to position',
  },
  {
    action: 'resize a panel',
    pointer: 'drag a resize handle',
    keyboard: 'Shift+arrows; menu: Resize',
  },
  {
    action: 'cancel a move',
    pointer: 'Escape while dragging',
    keyboard: 'Escape',
  },
  {
    action: 'use panel content',
    pointer: 'click it',
    keyboard: 'Enter or F2, then Escape',
  },
  {
    action: 'maximize and restore',
    pointer: 'the panel action, the restore button',
    keyboard: 'Control+Shift+M, Escape',
  },
  {
    action: 'open panel settings',
    pointer: 'the panel action',
    keyboard: 'Shift+F10, Settings',
  },
  {
    action: 'remove a panel',
    pointer: 'menu: Remove',
    keyboard: 'Delete; menu: Remove',
  },
  {
    action: 'open the panel menu',
    pointer: 'openMenu from a panel action',
    keyboard: 'Shift+F10 or ContextMenu',
  },
];
