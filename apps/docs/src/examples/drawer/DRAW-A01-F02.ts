import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F02',
  title: 'Physical placements',
  description: 'Anchor the drawer to the left, right, top or bottom edge.',
  expected:
    'The drawer slides in from the chosen edge; size is its width on the sides and its height on top or bottom.',
  controls: [
    {
      name: 'placement',
      label: 'Placement',
      type: 'select',
      default: 'left',
      options: [
        { value: 'left', label: 'left' },
        { value: 'right', label: 'right' },
        { value: 'top', label: 'top' },
        { value: 'bottom', label: 'bottom' },
      ],
    },
  ],
});
