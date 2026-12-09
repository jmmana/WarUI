import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F07',
  title: 'Spacing tokens and density variants',
  description: '--war-drawer-padding sets density.',
  expected: 'Compact is tight, comfortable is roomy.',
  controls: [
    {
      name: 'data-density',
      label: 'Density',
      type: 'select',
      default: 'compact',
      options: [
        { value: 'compact', label: 'compact' },
        { value: 'comfortable', label: 'comfortable' },
      ],
    },
  ],
  setup: (drawer, log) => {
    const padding = drawer.dataset.density === 'compact' ? '0.25rem' : '2rem';
    drawer.style.setProperty('--war-drawer-padding', padding);
    log(`padding: ${padding}`);
  },
});
