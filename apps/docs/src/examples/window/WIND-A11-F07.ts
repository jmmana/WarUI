import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F07',
  title: 'Error recovery',
  description:
    'A throwing guard or renderer shows an error panel, raises an event and offers retry.',
  expected: 'Close with a failing guard, then retry.',
  events: ['war-error', 'war-retry'],
  setup: ({ win, button }) => {
    button('Install failing guard', () => {
      win.beforeClose = () => {
        throw new Error('guard failed');
      };
    });
    button('close()', () => win.close());
    win.addEventListener('war-retry', () => {
      win.beforeClose = null;
    });
  },
});
