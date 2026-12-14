import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F19',
  title: 'Migration guide with deprecation warnings',
  description: 'Old option names keep working and say what to use.',
  expectedBehavior:
    'With compat on, old names are mapped and warned; the codemod rewrites source.',

  code: "createToaster({ compat: true });\ntoast('x', { timeout: 2000, closable: false });",
  run({ toast, button, log, create, toasterId }) {
    button('Old options with compat', async () => {
      const { configureWarToast } = await import('@warlockcode/warui');
      configureWarToast({ warnings: (w) => log(`${w.code}: ${w.message}`) });
      create({ id: toasterId, compat: true });
      toast('Legacy call', { timeout: 3000, closable: false } as never);
    });
    button('Run codemod', async () => {
      const { codemodToastSource, migrationTable } =
        await import('@warlockcode/warui');
      const result = codemodToastSource(
        "toast('a', { timeout: 100, closable: true });",
      );
      log(`${result.changes} change(s): ${result.code}`);
      log(
        migrationTable()
          .map((r) => `${r.from} -> ${r.to} (${r.code})`)
          .join('\n'),
      );
    });
  },
});
