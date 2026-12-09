import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F12',
  title: 'Full-Screen Expansion',
  description: 'Expand to the whole screen and back.',
  expected: 'The button inside the drawer toggles full screen.',
  inside: [
    [
      'Toggle full screen',
      (drawer) => (drawer.fullscreen = !drawer.fullscreen),
    ],
  ],
});
