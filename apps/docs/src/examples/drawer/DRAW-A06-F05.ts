import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F05',
  title: 'Scrollable body with fixed header',
  description: 'Only the body scrolls.',
  expected: 'Scroll the long list: the header stays in place.',
  attributes: [['heading', 'Long list']],
  setup: (drawer) => {
    for (let n = 1; n <= 40; n++) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${n}`;
      drawer.append(row);
    }
  },
});
