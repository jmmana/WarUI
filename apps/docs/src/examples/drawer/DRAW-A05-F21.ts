import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F21',
  title: 'Backdrop transitions, reduced motion and overlay lifecycle events',
  description: 'The overlay fades with the panel and reports each step.',
  expected: 'Events are logged; reduced motion removes the fade.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '600ms');
    log('--war-drawer-duration: 600ms');
  },
});
