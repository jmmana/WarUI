import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F04',
  title: 'Separate enter and exit timing',
  description: 'Exit has its own duration and easing.',
  expected: 'It opens slowly (700ms) and closes quickly (150ms).',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '700ms');
    drawer.style.setProperty('--war-drawer-exit-duration', '150ms');
    drawer.style.setProperty('--war-drawer-exit-easing', 'ease-in');
    log(
      '--war-drawer-duration: 700ms --war-drawer-exit-duration: 150ms --war-drawer-exit-easing: ease-in',
    );
  },
});
