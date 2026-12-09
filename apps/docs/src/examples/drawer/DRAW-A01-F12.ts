import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F12',
  title: 'Mini / rail mode',
  description: 'A docked drawer that collapses to a rail.',
  expected: 'Toggle switches between the rail and the full width.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['collapsed', true],
  ],
  actions: [['Toggle rail', (d) => (d.collapsed = !d.collapsed)]],
});
