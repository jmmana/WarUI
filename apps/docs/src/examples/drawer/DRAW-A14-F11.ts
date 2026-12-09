import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F11',
  title: 'Live config controls playground',
  description: 'Combine the main options.',
  expected: 'Each control changes the drawer on the next open.',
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
    {
      name: 'animation',
      label: 'Animation',
      type: 'select',
      default: 'slide',
      options: [
        { value: 'slide', label: 'slide' },
        { value: 'fade', label: 'fade' },
        { value: 'scale', label: 'scale' },
      ],
    },
    {
      name: 'backdrop',
      label: 'Backdrop',
      type: 'select',
      default: 'dimmed',
      options: [
        { value: 'dimmed', label: 'dimmed' },
        { value: 'transparent', label: 'transparent' },
        { value: 'none', label: 'none' },
      ],
    },
    { name: 'resizable', label: 'Resizable', type: 'checkbox', default: false },
  ],
});
