import { check, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F01',
  title: 'Bundle-size budget meter',
  description: 'Every module has a gzip budget enforced by a test.',
  expectedBehavior:
    'Tick the optional modules to see the bytes a configuration adds on top of the core. A test fails when any module grows past its budget.',
  controls: [
    check('pool', 'toast-pool', true),
    check('lazy', 'toast-lazy', true),
    check('ssr', 'toast-ssr', false),
    check('perf', 'toast-perf', false),
    check('bench', 'toast-benchmark', false),
  ],
  code: "import { toastSizeFor } from '@warlockcode/warui';\ntoastSizeFor(['toast-pool', 'toast-lazy']);",
  run({ button, log, values }) {
    button('Compute', async () => {
      const { toastSizeBudget, toastSizeFor } =
        await import('@warlockcode/warui');
      const chosen = [
        values.pool && 'toast-pool',
        values.lazy && 'toast-lazy',
        values.ssr && 'toast-ssr',
        values.perf && 'toast-perf',
        values.bench && 'toast-benchmark',
      ].filter(Boolean) as string[];
      const size = toastSizeFor(chosen);
      log(
        `core ${size.core} B + optional ${size.optional} B = ${size.total} B gzip`,
      );
      for (const entry of toastSizeBudget.filter((e) =>
        chosen.includes(e.module),
      ))
        log(`  ${entry.module}: ${entry.gzipBudget} B (${entry.description})`);
    });
  },
});
