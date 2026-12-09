import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F20',
  title: 'Updating service drawer content at runtime',
  description: 'ref.update() changes an open drawer.',
  expected: 'The heading and content change after one second.',
  actions: [
    [
      'Create from service',
      async (d, log) => {
        const ref = (
          d.constructor as unknown as {
            create: (options: object) => {
              closed: Promise<unknown>;
              close: (result?: unknown) => void;
              update: (options: object) => void;
            };
          }
        ).create({ heading: 'Loading', content: 'Please wait' });
        setTimeout(() => {
          ref.update({ heading: 'Ready', content: 'Updated content' });
          log('updated');
        }, 1000);
      },
    ],
  ],
});
