import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F07',
  title: 'Rubber-band resistance on overdrag',
  description: 'Pulling away from the edge resists.',
  expected:
    'Drag past the open position: the panel moves only a little and springs back.',
  attributes: [['swipe-to-close', true]],
});
