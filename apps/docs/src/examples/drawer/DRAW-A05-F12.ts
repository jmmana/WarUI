import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F12',
  title: 'Managed z-index stack',
  description: '--war-drawer-layer orders non-modal drawers.',
  expected:
    'The left drawer has the higher layer and stays above the wide right one.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['placement', 'left'],
    ['size', '70%'],
  ],
  setup: (drawer, log) => {
    const other = drawer.ownerDocument.createElement('war-drawer');
    other.mode = 'persistent';
    other.contained = true;
    other.size = '70%';
    other.heading = 'Lower layer';
    other.append('Second drawer');
    other.addEventListener('war-state-change', (event) => {
      log(`second: ${event.detail.current}`);
    });
    drawer.style.setProperty('--war-drawer-layer', '1002');
    drawer.ownerDocument.defaultView?.queueMicrotask(() => drawer.after(other));
  },
  actions: [
    ['Open lower drawer', (d) => (d.nextElementSibling as typeof d).show()],
  ],
});
