import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F13',
  title: 'Large lists inside the drawer',
  description: 'content-visibility skips off-screen rows.',
  expected: '5000 rows open quickly and scroll smoothly.',
  setup: (drawer, log) => {
    for (let i = 1; i <= 5000; i += 1) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${i}`;
      row.style.cssText =
        'content-visibility:auto;contain-intrinsic-size:auto 1.5rem';
      drawer.append(row);
    }
  },
});
