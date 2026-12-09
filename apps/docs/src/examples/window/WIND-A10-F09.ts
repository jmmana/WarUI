import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F09',
  title: 'Data adapters',
  description:
    'Rectangle and tuple adapters convert bounds both ways; write your own the same way.',
  expected: 'Load a rectangle from a legacy model and read it back.',
  setup: ({ win, button, log }) => {
    button('Apply rect', async () => {
      const { windowAdapters } = await import('@warlockcode/warui');
      win.setBounds(
        windowAdapters.rect.toBounds({
          left: 20,
          top: 30,
          right: 320,
          bottom: 230,
        }),
      );
    });
    button('Read as rect and tuple', async () => {
      const { windowAdapters } = await import('@warlockcode/warui');
      log(
        `${JSON.stringify(windowAdapters.rect.fromBounds(win.getBounds()))} ${JSON.stringify(windowAdapters.tuple.fromBounds(win.getBounds()))}`,
      );
    });
  },
});
