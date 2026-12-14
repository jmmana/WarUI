import { drawerDemo } from '../../lib/drawer-example.js';

interface Service {
  create(options: {
    portalHost: 'shared';
    heading: string;
    props: { placement: 'left' };
  }): { closed: Promise<unknown> };
  hostCount(): number;
}

export default drawerDemo({
  id: 'DRAW-A12-F19',
  title: 'Shared portal host for service drawers',
  description:
    'Drawers created with portalHost shared live in a single war-drawer-host that appears with the first one and is removed with the last.',
  expected:
    'Add drawers: the host count stays 1. Close them all: the count returns to 0.',
  actions: [
    [
      'Add shared drawer',
      (drawer, log) => {
        const WarDrawer = drawer.constructor as unknown as Service;
        const ref = WarDrawer.create({
          portalHost: 'shared',
          heading: 'Service drawer',
          props: { placement: 'left' },
        });
        log(`hosts: ${WarDrawer.hostCount()}`);
        void ref.closed.then(() => log(`hosts: ${WarDrawer.hostCount()}`));
      },
    ],
  ],
});
