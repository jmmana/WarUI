import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F05',
  title: 'Interrupted transitions',
  description:
    'A rapid toggle reverses from the current position and settles the superseded promise.',
  expected:
    'The first call resolves with interrupted: true and only the final transition fires its after event.',
  actions: [
    [
      'Toggle twice',
      (d, log) => {
        for (const p of [d.toggle(), d.toggle()])
          void p.then((o) => log(JSON.stringify(o)));
      },
    ],
  ],
});
