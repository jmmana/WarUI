import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F15',
  title: 'Bottom-Sheet Snap Points',
  description: 'A bottom sheet with fixed stops.',
  expected:
    'The sheet opens at 25%; the buttons inside move to the other stops.',
  attributes: [
    ['placement', 'bottom'],
    ['snap-points', '25%,50%,90%'],
    ['resizable', true],
  ],
  inside: [
    ['25%', (drawer) => drawer.snapTo(0)],
    ['50%', (drawer) => drawer.snapTo(1)],
    ['90%', (drawer) => drawer.snapTo(2)],
  ],
});
