import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F08',
  title: 'Touch scroll lock with scrollable drawer content',
  description: 'The body scrolls; the page does not chain behind it.',
  expected: 'Scrolling past the end of the list never scrolls the page.',
  attributes: [['scroll-lock', true]],
  setup: (drawer, log) => {
    for (let i = 1; i <= 40; i += 1) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${i}`;
      drawer.append(row);
    }
  },
});
