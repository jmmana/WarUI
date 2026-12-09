import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F08',
  title: 'Mirrored edge-swipe-to-open',
  description: 'In RTL the opening strip is on the other side.',
  expected: 'Swipe inward from the left side of the box.',
  attributes: [
    ['edge-swipe', true],
    ['contained', true],
    ['edge-size', '48'],
  ],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
