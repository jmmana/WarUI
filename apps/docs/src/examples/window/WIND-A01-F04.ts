import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F04',
  title: 'Window id and registry',
  description:
    'Every window is registered by id so the host can find and control it; duplicates are reported.',
  expected: 'List the windows, then focus one by id.',
  windows: [
    { id: 'reg-editor', heading: 'Editor', x: '10', y: '10' },
    { id: 'reg-preview', heading: 'Preview', x: '120', y: '60' },
  ],
  setup: ({ button, log }) => {
    button('getWindows()', async () => {
      const { windows } = await import('@warlockcode/warui');
      log(
        windows
          .getWindows()
          .map((w) => w.id)
          .join(', '),
      );
    });
    button('Focus the editor', async () => {
      const { windows } = await import('@warlockcode/warui');
      windows.get('reg-editor')?.focus();
    });
  },
});
