import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A07-F13',
  title: 'Global timing preference and reading-time duration',
  description: 'A reading preference and longer text mean more time.',
  expectedBehavior: 'The log shows the duration for each choice.',
  code: '<war-toaster reading-speed="180" duration-scale="2"></war-toaster>',
  run({ toast, store, button, log }) {
    for (const [label, durationScale] of [
      ['Standard', 1],
      ['Relaxed', 2],
    ] as const)
      button(label, () => {
        store.configure({ durationScale, readingSpeed: 180 });
        const { id } = toast('The report you asked for is ready to download');
        log(`${label}: ${store.find((t) => t.id === id)?.duration} ms`);
      });
  },
});
