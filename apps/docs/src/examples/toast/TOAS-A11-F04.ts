import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F04',
  title: 'Lazy container mounting',
  description: 'The region exists only while it is needed.',
  expectedBehavior:
    'The node count is 0 until the first toast, then 1; after the idle time it goes back to 0.',
  controls: [text('idle', 'removeAfterIdleMs', '1500')],
  code: 'const lazy = mountToasterLazily({ removeAfterIdleMs: 3000 });',
  run({ button, log, region, values }) {
    const count = () =>
      region.ownerDocument.querySelectorAll(
        'war-toaster[toaster-id="lazy-demo"], war-toaster',
      ).length;
    button('Start lazy mounting', async () => {
      const { mountToasterLazily, createToaster } =
        await import('@warlockcode/warui');
      const lazy = mountToasterLazily({
        toasterId: 'lazy-demo',
        removeAfterIdleMs: Number(values.idle),
        parent: region.parentElement ?? undefined,
      });
      log(`before first toast: mounted ${String(lazy.mounted)}`);
      createToaster({ id: 'lazy-demo' }).show('Mounted on demand', {
        duration: 1500,
      });
      setTimeout(
        () =>
          log(
            `mounted ${String(lazy.mounted)}, mounts ${lazy.mounts}, region nodes ${count()}`,
          ),
        300,
      );
      setTimeout(
        () => log(`after idle: mounted ${String(lazy.mounted)}`),
        Number(values.idle) + 2200,
      );
    });
  },
});
