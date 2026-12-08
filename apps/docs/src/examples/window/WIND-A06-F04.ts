import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F04',
  title: 'Popout to a browser window',
  description:
    'Content moves into a real browser window and back, keeping state; blockers are reported.',
  expected: 'Pop out, type, then pop in: the text is still there.',
  events: ['war-popup-blocked'],
  windows: [{ content: '<input aria-label="Note" placeholder="Type here">' }],
  setup: ({ win, button, log }) => {
    button('popout()', () =>
      log(win.popout() ? 'popped out' : 'popup blocked, staying inline'),
    );
    button('popin()', () => win.popin());
  },
});
