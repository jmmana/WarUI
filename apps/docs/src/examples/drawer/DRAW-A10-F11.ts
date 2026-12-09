import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F11',
  title: 'Mirrored enter and exit animations',
  description: 'The slide mirrors in RTL.',
  expected: 'The end drawer slides in from the left.',
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
