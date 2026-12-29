import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F22',
  'Reorder in a single column',
  'Below the stacked breakpoint Up and Down read and reorder the list.',
  {
    code: '{}',
    isEditing: true,
    setup({ s, select, range, watch }) {
      Object.assign(s, { stackBelow: 'md' });
      range(
        'Frame width',
        320,
        1200,
        960,
        (width) => (s.containerWidth = width),
      );
      select('stackBelow', ['md', 'lg', 'sm'], 'md', (value) =>
        Object.assign(s, { stackBelow: value }),
      );
      watch('panel-reorder', 'panel-grab-cancel');
    },
  },
);
