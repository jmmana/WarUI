import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F01',
  title: 'Default placement-aware slide transition',
  description: 'The panel slides in from its own edge.',
  expected: 'Pick an edge: the panel enters from there.',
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
});
