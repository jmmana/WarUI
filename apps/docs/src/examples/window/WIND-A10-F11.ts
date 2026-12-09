import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F11',
  title: 'Lazy loading and bundlers',
  description:
    'The element has its own side-effect module; the page shows the script bytes it really transferred.',
  expected: 'Import it on demand and read the measured size.',
  windows: [{ open: false }],
  setup: ({ win, button, log }) => {
    button('import() and open', async () => {
      await import('@warlockcode/warui');
      await win.show();
      const scripts = performance
        .getEntriesByType?.('resource')
        .filter((e) => e.name.endsWith('.js')) as
        PerformanceResourceTiming[] | undefined;
      const bytes = (scripts ?? []).reduce(
        (sum, e) => sum + (e.encodedBodySize || 0),
        0,
      );
      log(
        `${scripts?.length ?? 0} script files on this page, ${bytes} bytes encoded`,
      );
    });
  },
});
