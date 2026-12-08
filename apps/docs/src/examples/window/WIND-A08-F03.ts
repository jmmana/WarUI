import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F03',
  title: 'High-contrast theme',
  description:
    'Thick borders and focus rings and an underline on the active title, independent of the system.',
  expected: 'Compare the two windows.',
  attributes: [['theme', 'high-contrast']],
  windows: [
    { heading: 'High contrast', theme: 'high-contrast', x: '20', y: '20' },
    { heading: 'Default', x: '240', y: '80' },
  ],
});
