import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F12',
  title: 'Describing changes',
  description: 'A short summary of what changed since the last request.',
  expected: 'Move or resize, then ask what changed.',
  windows: [{ resizable: true }],
  setup: ({ win, button, log }) => {
    void win.updateComplete.then(() => win.describeChanges());
    button('Nudge', () =>
      win.moveTo(win.getBounds().x + 25, win.getBounds().y),
    );
    button('What changed?', () =>
      log(win.describeChanges() || 'nothing changed'),
    );
  },
});
