import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F10',
  title: 'Keyboard access to docked drawers via skip link and hotkey',
  description: 'hotkey focuses a docked drawer; a skip button does too.',
  expected: 'Press Alt+M or the skip button: focus moves to the drawer.',
  attributes: [
    ['mode', 'permanent'],
    ['hotkey', 'alt+m'],
  ],
  actions: [
    [
      'Skip to drawer',
      (d) => d.shadowRoot?.querySelector<HTMLElement>('.panel')?.focus(),
    ],
  ],
});
