import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F05',
  title: 'Snap to windows and grid',
  description: 'Guide lines align windows to each other, and an optional grid.',
  expected: 'Drag one window near another; set a grid to move in steps.',
  controls: [
    {
      name: 'grid',
      label: 'Grid size',
      type: 'number',
      default: 0,
      min: 0,
      max: 80,
    },
  ],
  windows: [
    { heading: 'Moving', x: '10', y: '10', width: '180', snapToWindows: true },
    { heading: 'Fixed', x: '300', y: '100', width: '180' },
  ],
  setup: ({ wins, values }) => {
    for (const win of wins) win.grid = Number(values.grid ?? 0);
  },
});
