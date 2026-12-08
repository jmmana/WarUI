import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F11',
  title: 'Workspace save and restore',
  description:
    'The whole arrangement is saved with a version and restored later.',
  expected: 'Arrange the windows, save, move them, then restore.',
  windows: [
    { id: 'ws-files', heading: 'Files', x: '10', y: '10' },
    { id: 'ws-log', heading: 'Log', x: '200', y: '90' },
  ],
  setup: ({ button, log }) => {
    const manager = async () => (await import('@warlockcode/warui')).windows;
    button('Save workspace', async () =>
      log(
        `saved ${(await manager()).saveWorkspace('warui-docs-ws').windows.length} windows`,
      ),
    );
    button('Restore workspace', async () =>
      log(`restored: ${(await manager()).loadWorkspace('warui-docs-ws')}`),
    );
  },
});
