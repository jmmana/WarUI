import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F02',
  title: 'Configurable test id strategy',
  description: 'testIdAttribute chooses the attribute.',
  expected: 'Ids are written to data-qa.',
  attributes: [['test-id', 'cart']],
  setup: (drawer, log) => {
    const type = drawer.constructor as unknown as { testIdAttribute: string };
    type.testIdAttribute = 'data-qa';
    drawer.addEventListener('war-after-close', () => {
      type.testIdAttribute = 'data-testid';
    });
    drawer.addEventListener('war-after-open', () => {
      const found = [
        ...(drawer.shadowRoot?.querySelectorAll('[data-qa]') ?? []),
      ];
      log(found.map((e) => e.getAttribute('data-qa')).join(' '));
    });
  },
});
