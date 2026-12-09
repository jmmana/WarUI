import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F12',
  title: 'Interruptible and reversible transitions',
  description: 'Reverse a transition while it is running.',
  expected:
    'The panel turns back from where it is; the first promise reports interrupted.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '1200ms');
    log('--war-drawer-duration: 1200ms');
  },
  actions: [
    [
      'Open, then reverse',
      async (d, log) => {
        const first = d.show();
        setTimeout(() => void d.hide(), 400);
        log(`first: ${JSON.stringify(await first)}`);
      },
    ],
  ],
});
