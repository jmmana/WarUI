import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F06',
  title: 'Synchronized backdrop transition',
  description: 'The backdrop fades over the same duration as the panel.',
  expected: 'Backdrop and panel start and finish together.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '900ms');
    log('--war-drawer-duration: 900ms');
  },
});
