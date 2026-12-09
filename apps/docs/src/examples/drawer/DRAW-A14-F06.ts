import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F06',
  title: 'Animation-disable test mode',
  description: 'WarUITestMode.instantTransitions skips motion.',
  expected: 'With the box checked the drawer opens instantly.',
  controls: [
    {
      name: 'data-instant-test',
      label: 'Test mode',
      type: 'checkbox',
      default: true,
    },
  ],
  setup: (drawer, log) => {
    void import('@warlockcode/warui').then(({ WarUITestMode }) => {
      const on = drawer.hasAttribute('data-instant-test');
      drawer.addEventListener(
        'war-before-open',
        () => (WarUITestMode.instantTransitions = on),
      );
      drawer.addEventListener(
        'war-after-close',
        () => (WarUITestMode.instantTransitions = false),
      );
      log(`instantTransitions on open: ${on}`);
    });
  },
});
