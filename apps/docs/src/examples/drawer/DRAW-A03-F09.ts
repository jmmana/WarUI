import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F09',
  title: 'Controlled Size and Two-Way Binding',
  description: 'Own the size in your state.',
  expected:
    'The buttons set size; dragging reports war-resize, which is written back to size.',
  attributes: [
    ['resizable', true],
    ['size', '20rem'],
  ],
  setup: (drawer, log) => {
    drawer.addEventListener('war-resize', (event) => {
      drawer.size = (event as CustomEvent<{ size: string }>).detail.size;
      log(`state: ${drawer.size}`);
    });
  },
  actions: [
    ['Set 16rem', (drawer) => ((drawer.size = '16rem'), drawer.resetSize())],
    ['Set 28rem', (drawer) => ((drawer.size = '28rem'), drawer.resetSize())],
  ],
});
