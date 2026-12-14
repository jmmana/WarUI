import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F04',
  title: 'Angular adapter (standalone, signals)',
  description:
    '<war-drawer-angular [open] (openChange)> binds an Angular signal to the drawer.',
  expected:
    'Open and close it: the open-change event reports each transition once and the signal follows.',
  attributes: [
    ['placement', 'right'],
    ['heading', 'Settings'],
  ],
});
