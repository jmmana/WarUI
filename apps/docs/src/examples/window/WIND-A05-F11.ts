import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F11',
  title: 'Chat windows',
  description:
    'Docked windows stack along the bottom edge, collapse to their header and show unread counts.',
  expected: 'Collapse a chat and receive a message.',
  attributes: [['dock', 'end']],
  windows: [
    {
      heading: 'Ana',
      dock: 'end',
      width: '200',
      height: '220',
      buttons: 'close',
    },
    {
      heading: 'Luis',
      dock: 'end',
      width: '200',
      height: '220',
      buttons: 'close',
    },
  ],
  setup: ({ wins, button }) => {
    let unread = 0;
    for (const win of wins) {
      const toggle = win.ownerDocument.createElement('button');
      toggle.slot = 'actions';
      toggle.textContent = '▾';
      toggle.setAttribute('aria-label', 'Collapse');
      toggle.addEventListener('click', () => {
        win.collapsed = !win.collapsed;
        if (!win.collapsed) win.badge = '';
      });
      win.append(toggle);
    }
    button('Message from Ana', () => {
      wins[0]!.badge = String(++unread);
    });
  },
});
