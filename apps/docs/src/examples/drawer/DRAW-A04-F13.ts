import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F13',
  title: 'Disabling gestures per mode and breakpoint',
  description: 'Gestures are off when docked and can be switched off.',
  expected: 'At 900px or wider the drawer docks and cannot be swiped.',
  attributes: [['swipe-to-close', true]],
  setup: (drawer, log) => {
    drawer.modeMap = { 0: 'temporary', 900: 'permanent' };
    log(`mode now: ${drawer.mode}`);
  },
});
