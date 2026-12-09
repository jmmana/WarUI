import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F05',
  title: 'Deferred heavy content rendering',
  description: 'Render heavy content after the panel has arrived.',
  expected: '500 rows appear after after-open, so the slide stays smooth.',
  setup: (drawer, log) => {
    drawer.addEventListener(
      'war-after-open',
      () => {
        for (let i = 1; i <= 500; i += 1) {
          const row = drawer.ownerDocument.createElement('p');
          row.textContent = `Row ${i}`;
          drawer.append(row);
        }
        log('500 rows rendered after the transition');
      },
      { once: true },
    );
  },
});
