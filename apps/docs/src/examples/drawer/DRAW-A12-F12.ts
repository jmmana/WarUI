import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F12',
  title: 'Rendering containment for the panel',
  description: 'The panel uses CSS containment.',
  expected: 'The computed contain value is logged.',
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      const panel = drawer.shadowRoot?.querySelector('.panel');
      if (panel) log(`contain: ${getComputedStyle(panel).contain}`);
    });
  },
});
