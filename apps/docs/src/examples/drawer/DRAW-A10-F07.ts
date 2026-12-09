import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F07',
  title: 'Mirrored swipe-to-close gesture',
  description: 'In RTL the closing drag mirrors.',
  expected: 'Drag left to close the end drawer.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
