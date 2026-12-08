import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F06',
  title: 'Notification windows',
  description:
    'Small windows that time out, pause while hovered or focused, stack and carry actions.',
  expected: 'Notify, then hover one: it stays.',
  events: ['war-close'],
  windows: [{ open: false }],
  setup: ({ add, button, log }) => {
    let count = 0;
    button('Notify', () => {
      const n = ++count;
      const win = add({
        heading: `Message ${n}`,
        buttons: 'close',
        timeout: 4000,
        width: '220',
        height: '120',
        x: 'end',
        y: String(((n - 1) % 3) * 130),
        content: '<button>Reply</button>',
      });
      win
        .querySelector('button')
        ?.addEventListener('click', () => log(`reply to ${n}`));
      win.addEventListener('war-close', () => win.remove());
    });
  },
});
