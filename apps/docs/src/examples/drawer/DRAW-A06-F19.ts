import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F19',
  title: 'Drawer service with dynamic component injection',
  description: 'WarDrawer.create() builds a drawer around any node.',
  expected:
    'A new drawer opens with an injected form and is removed after closing.',
  actions: [
    [
      'Create from service',
      async (d, log) => {
        const form = d.ownerDocument.createElement('form');
        form.innerHTML = '<label>Name <input name="name"></label>';
        const ref = (
          d.constructor as unknown as {
            create: (options: object) => {
              closed: Promise<unknown>;
              close: (result?: unknown) => void;
              update: (options: object) => void;
            };
          }
        ).create({ heading: 'Injected', content: form });
        log(`closed: ${JSON.stringify(await ref.closed)}`);
      },
    ],
  ],
});
