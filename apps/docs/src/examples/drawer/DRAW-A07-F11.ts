import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F11',
  title: 'Awaitable open and close methods',
  description: 'show() and hide() resolve when the transition ends.',
  expected: 'The outcome is logged after the panel stops moving.',
  actions: [
    [
      'Open and await',
      async (d, log) => log(`show resolved: ${JSON.stringify(await d.show())}`),
    ],
  ],
});
