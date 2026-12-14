import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F19',
  title: 'Semantic versioning and deprecation policy',
  description: 'Renamed options keep working, warn, then go.',
  expectedBehavior:
    'Each deprecated option has a code, the version it started in and the version that removes it.',

  code: "import { DEPRECATIONS } from '@warlockcode/warui';",
  run({ button, log, toasterId }) {
    button('List deprecations', async () => {
      const { DEPRECATIONS, toastGovernance } =
        await import('@warlockcode/warui');
      log(toastGovernance.versioning.deprecation);
      for (const d of DEPRECATIONS)
        log(
          `${d.code}: ${d.old} -> ${d.replacement} (since ${d.since}, removed in ${d.removeIn})`,
        );
    });
    button('Use a deprecated option', async () => {
      const { configureWarToast } = await import('@warlockcode/warui');
      configureWarToast({ warnings: (w) => log(`warning ${w.code}`) });
      const store = (await import('@warlockcode/warui')).createToaster({
        id: toasterId,
        compat: true,
      });
      store.onSecurity((event) =>
        log(`toast:${event.type} ${String(event.detail)}`),
      );
      store.show('Deprecated', { sticky: true } as never);
    });
  },
});
