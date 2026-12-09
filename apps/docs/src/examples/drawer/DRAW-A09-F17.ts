import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F17',
  title: 'Right-to-left and logical side handling in the shell',
  description: 'Start placement and shrink follow RTL.',
  expected:
    'The drawer docks on the right and the page shrinks from the right.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['placement', 'start'],
    ['content-behavior', 'shrink'],
    ['size', '12rem'],
  ],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
