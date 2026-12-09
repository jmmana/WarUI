import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F09',
  title: 'Axis lock and movement slop',
  description: 'Movement under 8px or mostly crosswise is not a swipe.',
  expected: 'Clicks and vertical drags leave this side drawer in place.',
  attributes: [['swipe-to-close', true]],
});
