import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F10',
  title: 'Direction-aware keyboard resizing',
  description: 'Arrow keys follow the physical edge.',
  expected: 'Right arrow widens this RTL end drawer.',
  attributes: [['resizable', true]],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
  },
});
