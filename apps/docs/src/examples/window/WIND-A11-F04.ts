import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A11-F04',
  title: 'Memory and cleanup',
  description:
    'Removing a window releases listeners, timers and registry entries; re-attaching works.',
  expected: 'Run a thousand cycles and compare the registry.',
  setup: ({ win, stage, button, log }) => {
    button('1000 cycles', async () => {
      const { windows } = await import('@warlockcode/warui');
      const before = windows.getWindows().length;
      for (let i = 0; i < 1000; i++) {
        const w = stage.ownerDocument.createElement('war-window');
        stage.append(w);
        w.remove();
      }
      log(`registered before ${before}, after ${windows.getWindows().length}`);
    });
    button('Detach and re-attach', () => {
      win.remove();
      stage.append(win);
      log(`attached: ${win.isConnected}, open: ${win.open}`);
    });
  },
});
