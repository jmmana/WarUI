import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F10',
  title: 'Interruptible transitions without queueing',
  description: 'A new request replaces the running one.',
  expected: 'Rapid toggles end in the last state with nothing queued.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '800ms');
    log('--war-drawer-duration: 800ms');
  },
  actions: [
    [
      'Toggle five times',
      async (d, log) => {
        for (let i = 0; i < 4; i += 1) void d.toggle();
        log(`final: ${JSON.stringify(await d.toggle())}`);
      },
    ],
  ],
});
