import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F07',
  title: 'Server rendering',
  description:
    'A closed window renders nothing on first paint and server markup upgrades without moving.',
  expected: 'Insert server markup and upgrade it.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Upgrade server HTML', () => {
      const host = stage.ownerDocument.createElement('div');
      host.innerHTML =
        '<war-window boundary="parent" heading="Closed on the server">hidden</war-window><war-window open boundary="parent" heading="Open on the server" x="20" y="20">Same markup in every locale.</war-window>';
      stage.append(...host.children);
      log('upgraded');
    });
  },
});
