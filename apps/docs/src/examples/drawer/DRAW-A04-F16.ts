import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F16',
  title: 'Release animation physics and reduced motion',
  description: 'The release uses the drawer duration and easing tokens.',
  expected: 'A released drag springs back; with reduced motion it jumps.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    drawer.style.setProperty(
      '--war-drawer-easing',
      'cubic-bezier(0.34, 1.5, 0.64, 1)',
    );
    drawer.style.setProperty('--war-drawer-duration', '400ms');
    log(
      '--war-drawer-easing: cubic-bezier(0.34, 1.5, 0.64, 1) --war-drawer-duration: 400ms',
    );
  },
});
