import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F16',
  title: 'Hover mode fallbacks for touch, keyboard and pen',
  expected:
    'Hover opens only for a mouse; touch, pen and keyboard fall back to the normal click or key activation.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' trigger="hover"',
      returns: ' trigger="hover"',
      warranty: ' trigger="hover"',
    }),
  setup: (accordion, _values, log) => {
    accordion.addEventListener('war-item-expand', (event) =>
      log(`opened ${(event as CustomEvent).detail.value}`),
    );
  },
});
