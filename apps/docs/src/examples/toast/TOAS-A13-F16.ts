import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F16',
  title: 'Visual-regression suite',
  description: 'Stable fixtures with predictable names.',
  expectedBehavior:
    'Each fixture renders without animation or timers and has a snapshot name.',
  controls: [
    choice('theme', 'theme', 'light', ['light', 'dark', 'high-contrast']),
    choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
  ],
  code: "const region = await renderToastFixture(host, toastVisualFixtures[0], { theme: 'dark', dir: 'rtl' });",
  run({ button, log, region, values }) {
    button('Render fixtures', async () => {
      const { toastVisualFixtures, renderToastFixture, fixtureSnapshotName } =
        await import('@warlockcode/warui');
      const host = region.ownerDocument.createElement('div');
      region.after(host);
      for (const fixture of toastVisualFixtures.slice(0, 4)) {
        await renderToastFixture(host, fixture, {
          theme: String(values.theme),
          dir: String(values.dir) as 'ltr' | 'rtl',
        });
        log(
          fixtureSnapshotName(
            fixture,
            String(values.theme),
            String(values.dir) as 'ltr' | 'rtl',
          ),
        );
      }
    });
  },
});
