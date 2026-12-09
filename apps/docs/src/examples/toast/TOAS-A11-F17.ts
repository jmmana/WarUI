import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F17',
  title: 'AbortSignal-Scoped Toasts and Route-Change Cleanup',
  description: 'Tie toasts to a task or page and clean them together.',
  expectedBehavior:
    'Leave page aborts the signal and closes its toasts; the global one stays.',
  code: "toast('Draft', { signal: page.signal });\npage.abort();",
  run({ toast, button, log }) {
    let page = new AbortController();
    button('Add page toasts', () => {
      for (const n of [1, 2])
        void toast(`Page toast ${n}`, {
          duration: 0,
          signal: page.signal,
        }).closed.then(({ reason }) => log(reason));
      toast('Global toast', { duration: 0 });
    });
    button('Leave page', () => {
      page.abort();
      page = new AbortController();
    });
  },
});
