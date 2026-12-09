import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F01',
  title: 'Drag to dismiss an open drawer',
  description: 'swipe-to-close lets the pointer drag the panel away.',
  expected: 'Drag toward the edge and release: the drawer closes.',
  attributes: [['swipe-to-close', true]],
});
