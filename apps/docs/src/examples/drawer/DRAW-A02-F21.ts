import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F21',
  title: 'Teardown while open',
  description:
    'Removing the element settles pending promises and removes the backdrop.',
  expected:
    'The promise resolves with interrupted: true and nothing else is logged.',
  actions: [
    [
      'Open and remove',
      (d, log) => {
        void d.show().then((o) => log(JSON.stringify(o)));
        d.remove();
      },
    ],
  ],
});
