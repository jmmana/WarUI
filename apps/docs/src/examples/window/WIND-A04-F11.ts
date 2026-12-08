import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F11',
  title: 'Badges and flashing',
  description:
    'A badge on the title and taskbar entry, and a limited flash that clears on focus.',
  expected: 'Notify, then click the window to clear it.',
  windows: [
    { heading: 'Inbox', x: '20', y: '20' },
    { heading: 'Editor', x: '220', y: '90' },
  ],
  setup: ({ wins, stage, button }) => {
    stage.after(stage.ownerDocument.createElement('war-window-taskbar'));
    const inbox = wins[0]!;
    let unread = 0;
    button('New message', () => {
      inbox.badge = String(++unread);
      inbox.flash(3);
    });
    inbox.addEventListener('war-activate', () => {
      unread = 0;
      inbox.badge = '';
    });
  },
});
