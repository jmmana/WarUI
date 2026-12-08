import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F09',
  title: 'Open and close animations',
  description:
    'Optional fade or scale on opening and a duration token for state moves, skipped under reduced motion; input is never blocked.',
  expected: 'Close and open the window.',
  controls: [
    {
      name: 'animation',
      label: 'Animation',
      type: 'select',
      default: 'scale',
      options: [
        { value: 'scale', label: 'Scale' },
        { value: 'fade', label: 'Fade' },
        { value: 'none', label: 'None' },
      ],
    },
  ],
  windows: [{ animation: 'scale' }],
  setup: ({ win, values, button }) => {
    win.animation = values.animation as 'fade';
    button('Reopen', async () => {
      await win.close();
      await win.show();
    });
  },
});
