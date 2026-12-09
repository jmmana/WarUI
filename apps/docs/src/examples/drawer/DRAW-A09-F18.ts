import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F18',
  title: 'Dual drawers in an app shell',
  description: 'Navigation on the start, details on the end.',
  expected: 'Both are docked-style and the page sits between them.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['placement', 'left'],
    ['size', '10rem'],
  ],
  setup: (drawer, log) => {
    const other = drawer.ownerDocument.createElement('war-drawer');
    other.mode = 'persistent';
    other.contained = true;
    other.placement = 'right';
    other.size = '10rem';
    other.heading = 'Details';
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(other));
    log('two drawers ready');
  },
  actions: [['Open details', (d) => (d.nextElementSibling as typeof d).show()]],
});
