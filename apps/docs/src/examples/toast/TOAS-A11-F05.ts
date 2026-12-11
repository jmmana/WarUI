import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F05',
  title: 'Zero layout thrash stacking',
  description: 'All measurements run before all writes.',
  expectedBehavior:
    'The counters show one read batch per update and no reads between writes; moves use transform.',

  code: 'console.log(toaster.layoutStats);',
  run({ toast, button, log, region, store }) {
    const toaster = region as unknown as {
      layoutStats: { batches: number; reads: number; writes: number };
    };
    button('Add four then dismiss first', () => {
      for (let i = 1; i <= 4; i += 1) toast(`Toast ${i}`, { duration: 0 });
      setTimeout(() => {
        const first =
          region.shadowRoot!.querySelector<HTMLElement>('[data-toast-id]');
        if (first) store.dismiss(first.dataset['toastId']!);
        setTimeout(() => log(JSON.stringify(toaster.layoutStats)), 400);
      }, 300);
    });
  },
});
