import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F11',
  title: 'Logical edges and right-to-left mirroring',
  description: 'The closing direction follows the resolved edge.',
  expected: 'In RTL the end drawer sits left and closes by dragging left.',
  attributes: [
    ['swipe-to-close', true],
    ['placement', 'end'],
  ],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
