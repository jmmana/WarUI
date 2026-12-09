import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F04',
  title: 'Scoped will-change lifecycle',
  description: 'will-change exists only while moving.',
  expected: 'It is transform, opacity while moving and auto at rest.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '600ms');
    drawer.addEventListener('war-state-change', (event) => {
      const state = event.detail.current;
      void drawer.updateComplete.then(() => {
        const panel = drawer.shadowRoot?.querySelector('.panel');
        if (panel) log(`${state}: ${getComputedStyle(panel).willChange}`);
      });
    });
  },
});
