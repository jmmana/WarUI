import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F04',
  title: 'Density and size',
  description: 'Density changes spacing and size changes type, independently.',
  expected: 'Combine both.',
  controls: [
    {
      name: 'density',
      label: 'Density',
      type: 'select',
      default: 'compact',
      options: [
        { value: 'compact', label: 'Compact' },
        { value: 'normal', label: 'Comfortable' },
        { value: 'spacious', label: 'Spacious' },
      ],
    },
    {
      name: 'size',
      label: 'Size',
      type: 'select',
      default: 'large',
      options: [
        { value: 'small', label: 'Small' },
        { value: 'medium', label: 'Medium' },
        { value: 'large', label: 'Large' },
      ],
    },
  ],
  setup: ({ win, values }) => {
    win.density = values.density as 'compact';
    win.size = values.size as 'large';
  },
});
