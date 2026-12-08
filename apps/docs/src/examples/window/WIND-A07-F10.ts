import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F10',
  title: 'Reduced motion',
  description:
    'The system preference removes animation and a manual override exists.',
  expected: 'Choose a motion setting and reopen.',
  controls: [
    {
      name: 'motion',
      label: 'Motion',
      type: 'select',
      default: 'reduce',
      options: [
        { value: 'auto', label: 'System' },
        { value: 'reduce', label: 'Reduce' },
        { value: 'full', label: 'Full' },
      ],
    },
  ],
  windows: [{ animation: 'scale', smooth: true }],
  setup: ({ win, values, button }) => {
    win.motion = values.motion as 'auto';
    button('Reopen', async () => {
      await win.close();
      await win.show();
    });
    button('Move', () => win.moveTo(win.getBounds().x > 50 ? 10 : 200, 20));
  },
});
