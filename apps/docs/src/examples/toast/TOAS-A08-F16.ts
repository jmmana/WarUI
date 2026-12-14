import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F16',
  title: 'Long-string resilience',
  description: 'Long words wrap instead of overflowing.',
  expectedBehavior: 'A very long unbroken word stays inside the toast.',
  code: "toast('A'.repeat(200));",
  run({ toast, region, button, log }) {
    button('Long word', () => {
      const id = toast('A'.repeat(200), { duration: 60000 }).id;
      setTimeout(() => {
        const t = region.shadowRoot!.querySelector<HTMLElement>(
          `[data-toast-id="${id}"]`,
        )!;
        log(
          `scrollWidth ${t.scrollWidth} <= clientWidth ${t.clientWidth}: ${t.scrollWidth <= t.clientWidth}`,
        );
      }, 120);
    });
  },
});
