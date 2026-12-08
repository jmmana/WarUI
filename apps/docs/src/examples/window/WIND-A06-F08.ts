import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F08',
  title: 'Close guards',
  description: 'Async checks and a combined question protect unsaved data.',
  expected: 'Close a marked window, or close them all.',
  windows: [
    { heading: 'Draft A', dirty: true, x: '20', y: '20' },
    { heading: 'Draft B', dirty: true, x: '240', y: '90' },
  ],
  setup: ({ wins, stage, button, log }) => {
    button('Close all', async () => {
      const { confirmWindow, windows } = await import('@warlockcode/warui');
      const ok = await windows.closeAll((dirty) =>
        confirmWindow(`Discard ${dirty.map((w) => w.heading).join(' and ')}?`, {
          container: stage,
          boundary: 'parent',
          heading: 'Unsaved',
        }),
      );
      log(`closed all: ${ok}`);
    });
    button('Add async guard', () => {
      for (const win of wins)
        win.beforeClose = () =>
          new Promise((resolve) => setTimeout(() => resolve(true), 800));
    });
  },
});
