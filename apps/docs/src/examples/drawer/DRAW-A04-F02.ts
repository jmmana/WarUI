import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F02',
  title: 'Edge swipe to open with configurable hit area',
  description: 'edge-swipe listens on a strip along the edge.',
  expected:
    'With the drawer closed, drag inward from the right side of the box: it opens.',
  attributes: [
    ['edge-swipe', true],
    ['edge-size', '48'],
    ['contained', true],
  ],
});
