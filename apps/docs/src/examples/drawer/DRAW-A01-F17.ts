import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F17',
  title: 'Multiple simultaneous drawers on different edges',
  description: 'Two persistent drawers open at once.',
  expected: 'Both stay open, one on each side.',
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
    other.append('Second drawer');
    other.addEventListener('war-state-change', (event) => {
      log(`second: ${event.detail.current}`);
    });
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(other));
  },
  actions: [
    ['Open the other side', (d) => (d.nextElementSibling as typeof d).show()],
  ],
});
