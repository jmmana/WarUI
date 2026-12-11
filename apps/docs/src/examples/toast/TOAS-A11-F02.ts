import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F02',
  title: 'Tree-shakeable modular entry points',
  description: 'Import only what you use.',
  expectedBehavior:
    'The list shows which modules the store pulls in; optional capabilities stay out unless you import them. A test checks the import graph.',

  code: "import { createToaster } from '@warlockcode/warui/components/toast/toast-store';\nimport { runToastBenchmark } from '@warlockcode/warui/components/toast/toast-benchmark';",
  run({ button, log }) {
    button('Show entry points', async () => {
      const { toastSizeBudget } = await import('@warlockcode/warui');
      log('core (always in the graph of toast-store / war-toaster):');
      for (const e of toastSizeBudget.filter((x) => !x.optional))
        log(`  ${e.module}`);
      log('optional (only when imported):');
      for (const e of toastSizeBudget.filter((x) => x.optional))
        log(`  ${e.module}`);
      log('package sideEffects lists only the custom-element files');
    });
  },
});
