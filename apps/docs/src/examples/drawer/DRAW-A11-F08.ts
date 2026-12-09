import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F08',
  title: 'Size tokens per placement',
  description: 'Width and height tokens set defaults.',
  expected: 'Side drawers are 26rem wide, sheets 12rem tall.',
  controls: [
    {
      name: 'placement',
      label: 'Placement',
      type: 'select',
      default: 'right',
      options: [
        { value: 'right', label: 'right' },
        { value: 'bottom', label: 'bottom' },
      ],
    },
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-width', '26rem');
    drawer.style.setProperty('--war-drawer-height', '12rem');
    log('--war-drawer-width: 26rem --war-drawer-height: 12rem');
  },
});
