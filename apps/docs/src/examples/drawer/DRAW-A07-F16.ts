import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F16',
  title: 'GPU-accelerated transforms and will-change management',
  description:
    'Only transform and opacity animate; will-change is set while moving.',
  expected:
    'will-change reads transform, opacity during transitions and auto at rest.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '600ms');
    drawer.addEventListener('war-state-change', (event) => {
      const state = event.detail.current;
      void drawer.updateComplete.then(() => {
        const panel = drawer.shadowRoot?.querySelector('.panel');
        if (panel)
          log(`${state}: will-change=${getComputedStyle(panel).willChange}`);
      });
    });
  },
});
