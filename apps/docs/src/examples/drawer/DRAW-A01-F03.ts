import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F03',
  title: 'Logical placements with RTL mirroring',
  description:
    'start and end follow the writing direction; physical edges never mirror.',
  expected:
    'With start, the drawer is on the left in LTR and on the right after switching to RTL, even while open.',
  controls: [
    {
      name: 'placement',
      label: 'Placement',
      type: 'select',
      default: 'start',
      options: [
        { value: 'start', label: 'start' },
        { value: 'end', label: 'end' },
        { value: 'left', label: 'left' },
        { value: 'right', label: 'right' },
      ],
    },
    {
      name: 'dir',
      label: 'Direction',
      type: 'select',
      default: 'ltr',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
      ],
    },
  ],
  inside: [
    ['Switch direction', (d) => (d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl')],
  ],
});
