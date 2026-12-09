import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F21',
  title: 'Physical placement opt-out',
  description: 'left and right never mirror.',
  expected: 'In RTL the left drawer is still on the left.',
  attributes: [['placement', 'left']],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
