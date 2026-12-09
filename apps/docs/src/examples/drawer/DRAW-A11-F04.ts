import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F04',
  title: 'High-contrast theme and forced-colors support',
  description: 'High-contrast tokens, and system colours when forced.',
  expected: 'Black panel with white text; forced-colors adds a visible border.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-background', '#000000');
    drawer.style.setProperty('--war-drawer-color', '#ffffff');
    drawer.style.setProperty('--war-drawer-elevation', '0 0 0 3px #ffffff');
    log(
      '--war-drawer-background: #000000 --war-drawer-color: #ffffff --war-drawer-elevation: 0 0 0 3px #ffffff',
    );
  },
});
