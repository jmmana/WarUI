import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F09',
  title: 'Forced colours',
  description:
    'Borders, focus and the active window use system colours; activity is also shown by weight and slant.',
  expected: 'Turn on a forced-colours mode: the frames stay visible.',
  windows: [
    { heading: 'Active', x: '20', y: '20' },
    { heading: 'Inactive', x: '220', y: '80' },
  ],
  setup: ({ wins }) => {
    wins[0]!.focus();
  },
});
