import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F01',
  title: 'Automatic breakpoint mode switching',
  description: 'modeMap switches modes as the window resizes.',
  expected:
    'Resize across 900px: mode-change is logged and the drawer docks or floats.',
  setup: (drawer, log) => {
    drawer.modeMap = { 0: 'temporary', 900: 'permanent' };
    log(`mode now: ${drawer.mode}`);
  },
});
