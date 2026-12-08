import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F07',
  title: 'Window shortcuts',
  description:
    'Configurable keys close, minimize and cycle windows, ignored while typing.',
  expected: 'Focus a window and press Alt+M, Alt+W or Alt+N.',
  windows: [
    {
      heading: 'One',
      x: '20',
      y: '20',
      content:
        '<p>Alt+M minimize, Alt+W close, Alt+N next.</p><input aria-label="Typing is ignored">',
    },
    {
      heading: 'Two',
      x: '240',
      y: '90',
      content: '<p>Alt+M minimize, Alt+W close, Alt+N next.</p>',
    },
  ],
});
