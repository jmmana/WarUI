import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F04',
  title: 'Size, min/max bounds and units',
  description:
    'size is clamped between min-size and max-size and keeps a viewport gutter. Any CSS unit works.',
  expected:
    'The width follows the clamp and war-size-change logs the resolved pixels. Without a size the drawer is 20rem wide (16rem tall).',
  controls: [
    { name: 'size', label: 'Size', type: 'text', default: '70vw' },
    { name: 'min-size', label: 'Min size', type: 'text', default: '15rem' },
    { name: 'max-size', label: 'Max size', type: 'text', default: '30rem' },
    {
      name: 'viewport-gutter',
      label: 'Viewport gutter',
      type: 'text',
      default: '3rem',
    },
  ],
});
