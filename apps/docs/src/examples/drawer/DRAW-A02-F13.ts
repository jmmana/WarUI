import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F13',
  title: 'Swipe-to-close reason with gesture details',
  description: 'A swipe closes with reason "swipe" and the gesture as result.',
  expected:
    'Drag the panel toward its edge: after-close logs reason swipe with distance and velocity.',
  attributes: [['swipe-to-close', true]],
});
