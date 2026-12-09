import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F17',
  title: 'Gesture interruption and cancellation',
  description: 'Escape or a lost pointer abandons the drag.',
  expected:
    'Press Escape mid-drag: the drag is cancelled and the drawer closes by Escape.',
  attributes: [['swipe-to-close', true]],
});
