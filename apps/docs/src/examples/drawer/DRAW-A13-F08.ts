import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F08',
  title: 'Imperative drawer service',
  description: 'Open and close without markup; await the result.',
  expected:
    'The drawer closes itself after 2 seconds and the result is logged.',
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
        ).create({ heading: 'Imperative' });
        setTimeout(() => ref.close('done'), 2000);
        log(`result: ${JSON.stringify(await ref.closed)}`);
      },
    ],
  ],
});
