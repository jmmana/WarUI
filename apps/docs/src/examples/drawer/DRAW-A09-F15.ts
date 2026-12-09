import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F15',
  title: 'Responsive width and per-breakpoint resize persistence',
  description: 'With a sizeMap, each breakpoint stores its own size.',
  expected: 'Resize, reload: the size returns for this breakpoint only.',
  attributes: [
    ['resizable', true],
    ['persist-key', 'docs-breakpoint'],
  ],
  setup: (drawer, log) => {
    drawer.sizeMap = { 0: '90%', 900: '24rem' };
    log(`viewport ${drawer.ownerDocument.defaultView?.innerWidth}px`);
  },
});
