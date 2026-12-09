import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F08',
  title: 'Keyboard-Operable Resize Handle',
  description: 'Resize with the keyboard.',
  expected:
    'Focus the edge bar: arrows change 16px, Shift 64px, Home and End go to the limits, Enter resets.',
  attributes: [['resizable', true]],
});
