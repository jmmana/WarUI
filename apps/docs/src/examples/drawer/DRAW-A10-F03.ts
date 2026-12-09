import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F03',
  title: 'Per-instance direction override',
  description: 'dir on the drawer wins.',
  expected: 'This drawer behaves as RTL while the page stays LTR.',
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
