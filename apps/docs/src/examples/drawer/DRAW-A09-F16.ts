import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F16',
  title: 'Transition control during mode switches',
  description: 'A breakpoint switch does not animate.',
  expected: 'Switching mode while open moves the drawer with no slide.',
  attributes: [['contained', true]],
  inside: [['Switch to persistent', (d) => (d.modeMap = { 0: 'persistent' })]],
});
