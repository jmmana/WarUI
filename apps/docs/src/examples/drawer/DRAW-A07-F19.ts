import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F19',
  title: 'Transition state attributes and motion tokens',
  description: 'data-state mirrors the lifecycle; tokens set the motion.',
  expected: 'data-state is logged as opening, open, closing, closed.',
  setup: (drawer, log) => {
    new MutationObserver(() =>
      log(`data-state=${drawer.getAttribute('data-state')}`),
    ).observe(drawer, { attributeFilter: ['data-state'] });
  },
});
