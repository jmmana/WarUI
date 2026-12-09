import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F13',
  title: 'Safe-area insets for notched devices',
  description: 'The panel pads itself by the safe-area insets.',
  expected:
    'Simulated 32px insets keep content clear of the notch and home bar.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-safe-top', '32px');
    drawer.style.setProperty('--war-drawer-safe-bottom', '32px');
    log('--war-drawer-safe-top: 32px --war-drawer-safe-bottom: 32px');
  },
});
