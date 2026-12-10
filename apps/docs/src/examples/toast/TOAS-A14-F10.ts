import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F10',
  title: 'Zero network calls',
  description: 'Showing toasts makes no requests.',
  expectedBehavior: 'The request count does not change when toasts are shown.',
  code: "performance.getEntriesByType('resource').length;",
  run({ toast, region, button, log }) {
    button('Show 10 toasts', () => {
      const view = region.ownerDocument.defaultView!;
      const before = view.performance.getEntriesByType('resource').length;
      for (let i = 0; i < 10; i++) toast(`Toast ${i}`, { duration: 1500 });
      setTimeout(() => {
        const after = view.performance.getEntriesByType('resource').length;
        log(`requests before ${before}, after ${after}`);
      }, 300);
    });
  },
});
