import { choice, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F03',
  title: 'SSR- and worker-safe import',
  description: 'Importing never touches window or document.',
  expectedBehavior:
    'The store works with no DOM: toasts are queued and nothing throws. The environment switch only changes what this page reports.',
  controls: [
    choice('env', 'Environment', 'browser', [
      'browser',
      'server',
      'worker',
      'test',
    ]),
  ],
  code: "// In Node, a worker or a test with no DOM:\nimport { toast } from '@warlockcode/warui/components/toast/toast-store';\ntoast('Saved');",
  run({ button, log, values }) {
    button('Simulate environment', async () => {
      const env = String(values.env);
      const { createToaster } = await import('@warlockcode/warui');
      const store = createToaster({ id: `ssr-${env}` });
      const handle = store.show(`Created in ${env}`, { duration: 0 });
      log(`${env}: window ${typeof window}, document ${typeof document}`);
      log(
        `toast ${handle.id} queued without a DOM; count ${store.getAll().length}`,
      );
      handle.dismiss();
    });
  },
});
