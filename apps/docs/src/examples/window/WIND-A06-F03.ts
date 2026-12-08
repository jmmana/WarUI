import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F03',
  title: 'Window manager',
  description:
    'One optional service creates, finds and arranges windows from anywhere.',
  expected: 'Create windows and arrange them through the manager.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    let count = 0;
    const manager = async () => (await import('@warlockcode/warui')).windows;
    button('Create', async () => {
      (await manager()).create(
        {
          id: `svc-${++count}`,
          heading: `Window ${count}`,
          boundary: 'parent',
          width: '220',
          height: '140',
        },
        stage,
      );
    });
    button('Find first', async () =>
      log((await manager()).get('svc-1')?.heading ?? 'none'),
    );
    button('Cascade all', async () => {
      const m = await manager();
      m.cascade(m.getWindows(true));
    });
  },
});
