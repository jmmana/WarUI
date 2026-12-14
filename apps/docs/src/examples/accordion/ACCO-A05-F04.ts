import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F04',
  title: 'Per-item mount strategy override',
  expected: 'Each item has its own mount value: eager, lazy and unmount.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' mount="eager"',
      returns: ' mount="lazy"',
      warranty: ' mount="unmount"',
    }),
  setup: (accordion, _values, log) => {
    for (const name of ['content-mount', 'content-unmount'])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name}: ${(event as CustomEvent).detail.value}`),
      );
  },
});
