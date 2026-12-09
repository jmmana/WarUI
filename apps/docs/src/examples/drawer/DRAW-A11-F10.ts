import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F10',
  title: 'Motion tokens and reduced motion',
  description: 'Duration and easing tokens, off under reduced motion.',
  expected: 'A slower eased slide; none with reduced motion.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '600ms');
    drawer.style.setProperty(
      '--war-drawer-easing',
      'cubic-bezier(0.2, 0, 0, 1)',
    );
    log(
      '--war-drawer-duration: 600ms --war-drawer-easing: cubic-bezier(0.2, 0, 0, 1)',
    );
  },
});
