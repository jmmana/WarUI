import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F05',
  title: 'Transition type: slide, fade, scale and combinations',
  description: 'The animation attribute picks the transition.',
  expected: 'Each type enters differently.',
  controls: [
    {
      name: 'animation',
      label: 'Animation',
      type: 'select',
      default: 'slide',
      options: [
        { value: 'slide', label: 'slide' },
        { value: 'fade', label: 'fade' },
        { value: 'scale', label: 'scale' },
        { value: 'slide-fade', label: 'slide-fade' },
        { value: 'none', label: 'none' },
      ],
    },
  ],
});
