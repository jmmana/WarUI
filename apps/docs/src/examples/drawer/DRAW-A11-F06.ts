import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F06',
  title: 'Placement-aware radius tokens',
  description: 'Only inner corners are rounded.',
  expected: 'The two corners facing the page are round on every edge.',
  controls: [
    {
      name: 'placement',
      label: 'Placement',
      type: 'select',
      default: 'right',
      options: [
        { value: 'right', label: 'right' },
        { value: 'left', label: 'left' },
        { value: 'top', label: 'top' },
        { value: 'bottom', label: 'bottom' },
      ],
    },
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-radius', '1.5rem');
    log('--war-drawer-radius: 1.5rem');
  },
});
