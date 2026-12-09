import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F02',
  title: 'Docked drawer exposed as a navigation or complementary landmark',
  description:
    'Permanent is navigation; persistent is complementary; role overrides.',
  expected: 'The landmark role is logged.',
  attributes: [
    ['mode', 'permanent'],
    ['label', 'Sections'],
  ],
  setup: (drawer, log) => {
    void drawer.updateComplete.then(() => {
      const panel = drawer.shadowRoot?.querySelector('.panel');
      log(`landmark: ${panel?.getAttribute('role')}`);
    });
  },
});
