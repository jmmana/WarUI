import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F02',
  title: 'Light, dark and auto',
  description:
    'A window theme that follows the system or is forced either way.',
  expected: 'Switch the theme.',
  attributes: [['theme', 'dark']],
  controls: [
    {
      name: 'theme',
      label: 'Theme',
      type: 'select',
      default: 'dark',
      options: [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'auto', label: 'Auto' },
      ],
    },
  ],
  setup: ({ win, values }) => {
    win.theme = values.theme as 'dark';
  },
});
