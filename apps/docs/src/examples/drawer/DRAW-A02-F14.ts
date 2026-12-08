import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F14',
  title: 'Close with a result',
  description: 'hide(reason, result) hands a value to closed().',
  expected:
    'closed() logs the reason and result; a close with Escape has no result.',
  actions: [
    [
      'Open and wait for result',
      async (d, log) => {
        await d.show();
        log(JSON.stringify(await d.closed()));
      },
    ],
  ],
  inside: [['Apply', (d) => d.hide('apply', { filters: 2 })]],
});
