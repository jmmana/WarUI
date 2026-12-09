import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F02',
  title: 'Custom breakpoint-to-mode map',
  description: 'Any widths and modes can be mapped.',
  expected: 'Below 600px temporary, below 1200px persistent, otherwise docked.',
  setup: (drawer, log) => {
    drawer.modeMap = { 0: 'temporary', 600: 'persistent', 1200: 'permanent' };
    log(`mode now: ${drawer.mode}`);
  },
});
