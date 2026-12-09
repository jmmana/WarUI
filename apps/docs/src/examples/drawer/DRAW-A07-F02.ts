import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F02',
  title: 'Configurable transition duration',
  description: '--war-drawer-duration sets the speed.',
  expected: 'Opening and closing each take 800ms.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '800ms');
    log('--war-drawer-duration: 800ms');
  },
});
