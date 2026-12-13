import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F18',
  title: 'Async and deferred panel content',
  expected:
    'Opening Analytics shows a loading state immediately (the panel is aria-busy), then the content. A load error shows a retry button inside the panel. Prefetch on hover or focus makes the open instant.',
  controls: [
    {
      name: 'latency',
      label: 'Simulated latency (ms)',
      type: 'number',
      default: 1500,
      min: 0,
      max: 5000,
    },
    check('error', 'Simulate load error'),
    check('prefetch', 'Prefetch on hover/focus', true),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Overview', 'Analytics', 'Billing'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} content`,
    }));
    accordion.prefetchOn = values.prefetch ? ['hover', 'focus'] : [];
    const analytics = accordion
      .getItems()
      .find((item) => item.value === 'analytics');
    if (!analytics) return;
    let failures = Boolean(values.error);
    analytics.loader = (signal) =>
      new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => {
          if (failures) {
            failures = false;
            reject(new Error('offline'));
          } else resolve('Loaded the analytics chunk.');
        }, Number(values.latency));
        signal.addEventListener('abort', () => clearTimeout(timer));
      });
    accordion.addEventListener('war-content-load', () => log('content-load'));
    accordion.addEventListener('war-content-error', () =>
      log('content-error: use Retry'),
    );
  },
});
