import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F07',
  title: 'Sizes and densities',
  description:
    'Compact, normal and spacious chrome with usable targets, switched live.',
  expected: 'Choose a density.',
  controls: [
    {
      name: 'density',
      label: 'Density',
      type: 'select',
      default: 'compact',
      options: [
        { value: 'compact', label: 'Compact' },
        { value: 'normal', label: 'Normal' },
        { value: 'spacious', label: 'Spacious' },
      ],
    },
  ],
  setup: ({ win, values }) => {
    win.density = values.density as 'compact';
  },
});
