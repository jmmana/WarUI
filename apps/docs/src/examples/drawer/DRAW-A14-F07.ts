import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F07',
  title: 'Observable state attributes for deterministic waits',
  description: 'Wait for data-state instead of sleeping.',
  expected: 'The test-style wait resolves when data-state is open.',
  actions: [
    [
      'Open and wait for state',
      (d, log) => {
        const observer = new MutationObserver(() => {
          if (d.getAttribute('data-state') !== 'open') return;
          observer.disconnect();
          log('data-state=open reached');
        });
        observer.observe(d, { attributeFilter: ['data-state'] });
        void d.show();
      },
    ],
  ],
});
