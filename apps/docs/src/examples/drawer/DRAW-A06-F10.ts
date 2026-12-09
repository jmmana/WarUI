import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F10',
  title: 'Scroll position control and restore',
  description:
    'restore-scroll returns the body to where it was; bodyScroll sets it.',
  expected: 'Scroll, close and reopen: the position is kept.',
  attributes: [['restore-scroll', true]],
  setup: (drawer, log) => {
    for (let i = 1; i <= 40; i += 1) {
      const row = drawer.ownerDocument.createElement('p');
      row.textContent = `Row ${i}`;
      drawer.append(row);
    }
  },
  actions: [
    [
      'Open at row 20',
      async (d) => {
        await d.show();
        d.bodyScroll = 700;
      },
    ],
  ],
});
