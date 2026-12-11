import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F21',
  title: 'Cross-adapter conformance suite and parity matrix',
  description: 'The same scenarios run against every adapter.',
  expectedBehavior:
    'Run the suite for the web component and the plain core; the matrix shows pass or fail per scenario and whether behaviour is identical.',

  code: "const run = await runConformance(defineAdapterHarness({ name: 'my-adapter', mount }));",
  run({ button, log, region }) {
    button('Run conformance', async () => {
      const {
        runConformance,
        defineAdapterHarness,
        parityReport,
        createToaster,
      } = await import('@warlockcode/warui');
      let n = 0;
      const harness = defineAdapterHarness({
        name: 'web-component',
        mount: () => {
          const id = `conf-${Date.now()}-${(n += 1)}`;
          const el = region.ownerDocument.createElement(
            'war-toaster',
          ) as HTMLElement & {
            toasterId: string;
            updateComplete: Promise<unknown>;
          };
          el.toasterId = id;
          region.after(el);
          const s = createToaster({ id, bufferBeforeMount: false });
          const items = () => [
            ...el.shadowRoot!.querySelectorAll('[part~="toast"]'),
          ];
          return {
            show: (message, options) => s.show(message, options as never).id,
            dismiss: (toastId) => void s.remove(toastId),
            visibleTexts: () => items().map((e) => e.textContent ?? ''),
            roles: () => items().map((e) => e.getAttribute('role') ?? ''),
            settle: async () => {
              await new Promise((r) => setTimeout(r, 0));
              await el.updateComplete;
            },
            dispose: () => el.remove(),
          };
        },
      });
      const run = await runConformance(harness);
      const report = parityReport([run]);
      for (const row of report.rows)
        log(
          `${row.id} ${row.title}: ${row.byAdapter['web-component'] ? 'pass' : 'FAIL'}`,
        );
      log(`identical across adapters: ${report.identical}`);
    });
  },
});
