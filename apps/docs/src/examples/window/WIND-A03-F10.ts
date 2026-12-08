import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F10',
  title: 'Visibility handling',
  description:
    'An event tells the content to pause when minimized or hidden and to resume.',
  expected:
    'Minimize the window: the counter stops; restore it and it continues.',
  events: ['war-visibility-change'],
  windows: [{ open: false, content: '<p>Ticks: <output>0</output></p>' }],
  setup: ({ win, button }) => {
    let ticks = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    win.addEventListener('war-visibility-change', (event) => {
      clearInterval(timer);
      if ((event as CustomEvent).detail.visible)
        timer = setInterval(() => {
          if (!win.isConnected) clearInterval(timer);
          const out = win.querySelector('output');
          if (out) out.textContent = String(++ticks);
        }, 500);
    });
    void win.show();
    button('Restore', () => win.restore());
  },
});
