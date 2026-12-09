import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F04',
  title: 'Click-to-close backdrop with veto',
  description: 'A backdrop click closes the drawer unless you veto it.',
  expected:
    'The first backdrop click is vetoed and logged; the next one closes.',
  setup: (drawer, log) => {
    let vetoed = false;
    drawer.addEventListener('war-before-close', (event) => {
      const { reason } = (event as CustomEvent<{ reason: string }>).detail;
      if (reason !== 'backdrop' || vetoed) return;
      vetoed = true;
      event.preventDefault();
      log('vetoed once');
    });
  },
});
