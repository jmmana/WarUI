import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F15',
  title: 'Responsive mode switching by breakpoint',
  description: 'modeMap picks the mode from the viewport width.',
  expected:
    'At 900px or wider the drawer is docked; narrower it is temporary. mode-change is logged.',
  setup: (drawer, log) => {
    drawer.modeMap = { 0: 'temporary', 900: 'permanent' };
    log(`mode now: ${drawer.mode}`);
  },
});
