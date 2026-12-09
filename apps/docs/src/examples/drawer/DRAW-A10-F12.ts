import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F12',
  title: 'Logical CSS properties and theming tokens',
  description: 'Padding and header layout follow direction.',
  expected:
    'With dir=rtl the header and text align to the right; padding token applies.',
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
    drawer.style.setProperty('--war-drawer-padding', '2rem');
  },
});
