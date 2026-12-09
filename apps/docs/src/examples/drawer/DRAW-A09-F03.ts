import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F03',
  title: 'Open-state policy across mode switches',
  description: 'close-on-mode-change decides whether an open drawer survives.',
  expected:
    'With the box checked, switching mode closes the drawer with reason mode-change.',
  controls: [
    {
      name: 'close-on-mode-change',
      label: 'Close on mode change',
      type: 'checkbox',
      default: true,
    },
  ],
  setup: (drawer, log) => {
    drawer.contained = true;
  },
  inside: [['Simulate wide screen', (d) => (d.modeMap = { 0: 'persistent' })]],
});
