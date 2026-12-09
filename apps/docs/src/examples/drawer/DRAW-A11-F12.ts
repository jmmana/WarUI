import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F12',
  title: 'Per-slot inline style and token overrides',
  description: 'Set tokens inline on one instance.',
  expected: 'Only this drawer changes padding and radius.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-padding', '2rem');
    drawer.style.setProperty('--war-drawer-radius', '1rem');
    log('--war-drawer-padding: 2rem --war-drawer-radius: 1rem');
  },
});
