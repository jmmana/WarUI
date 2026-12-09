import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F17',
  title: 'RTL and logical-property theming',
  description: 'The same tokens work mirrored.',
  expected:
    'Rounded inner corners are on the right side of a left drawer in RTL.',
  attributes: [['placement', 'end']],
  setup: (drawer, log) => {
    drawer.dir = 'rtl';
    log('direction: rtl');
    drawer.style.setProperty('--war-drawer-radius', '1.5rem');
  },
});
