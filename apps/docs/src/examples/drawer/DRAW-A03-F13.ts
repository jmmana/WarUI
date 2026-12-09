import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F13',
  title: 'Collapse to Rail',
  description: 'Shrink a docked drawer to a narrow rail.',
  expected:
    'The button collapses the drawer to its rail size and expands it again.',
  attributes: [
    ['mode', 'permanent'],
    ['placement', 'start'],
    ['rail-size', '3.5rem'],
  ],
  actions: [
    ['Toggle rail', (drawer) => (drawer.collapsed = !drawer.collapsed)],
  ],
});
