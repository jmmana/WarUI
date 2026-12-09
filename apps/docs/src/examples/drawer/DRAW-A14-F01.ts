import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F01',
  title: 'Stable test ids on every drawer part',
  description: 'test-id prefixes an id on each part.',
  expected: 'The ids are logged after opening.',
  attributes: [['test-id', 'cart']],
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () => {
      const found = [
        ...(drawer.shadowRoot?.querySelectorAll('[data-testid]') ?? []),
      ];
      log(found.map((e) => e.getAttribute('data-testid')).join(' '));
    });
  },
});
