import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F05',
  title: 'Elevation tokens',
  description: '--war-drawer-elevation replaces the shadow.',
  expected: 'The panel casts a much deeper shadow.',
  setup: (drawer, log) => {
    drawer.style.setProperty(
      '--war-drawer-elevation',
      '0 0 4rem rgb(0 0 0 / 60%)',
    );
    log('--war-drawer-elevation: 0 0 4rem rgb(0 0 0 / 60%)');
  },
});
