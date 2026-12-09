import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F20',
  title: 'Lifecycle parity without animation',
  description:
    'animation="none" keeps the same events and asynchronous promises.',
  expected: 'Switch the animation off: the log order is identical.',
  controls: [
    {
      name: 'animation',
      label: 'Animation',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'slide', label: 'slide' },
      ],
    },
  ],
});
