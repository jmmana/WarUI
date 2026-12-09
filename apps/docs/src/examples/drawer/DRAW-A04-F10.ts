import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F10',
  title: 'Scroll-versus-drag disambiguation for scrollable content',
  description: 'A scrolled sheet scrolls before it drags.',
  expected:
    'Scroll down, then drag: the list scrolls back first; at the top the sheet drags.',
  attributes: [
    ['swipe-to-close', true],
    ['placement', 'bottom'],
    ['size', '60%'],
  ],
  setup: (drawer, log) => {
    for (let i = 1; i <= 30; i += 1) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${i}`;
      drawer.append(row);
    }
  },
});
