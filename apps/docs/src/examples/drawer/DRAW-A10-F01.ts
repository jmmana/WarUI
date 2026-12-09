import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F01',
  title: 'Logical start/end placement',
  description: 'start and end follow the writing direction.',
  expected: 'start is left in LTR.',
  controls: [
    {
      name: 'placement',
      label: 'Placement',
      type: 'select',
      default: 'start',
      options: [
        { value: 'start', label: 'start' },
        { value: 'end', label: 'end' },
      ],
    },
  ],
});
