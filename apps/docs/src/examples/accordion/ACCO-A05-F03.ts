import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F03',
  title: 'Unmount on close',
  expected:
    'A panel is removed when its item closes and created again on the next open.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' mount="unmount"',
      returns: ' mount="unmount"',
      warranty: ' mount="unmount"',
    }),
  setup: (accordion, _values, log) => {
    for (const name of ['content-mount', 'content-unmount'])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name}: ${(event as CustomEvent).detail.value}`),
      );
    log(
      'panels in DOM: ' +
        accordion
          .getItems()
          .filter((item) => item.shadowRoot?.querySelector('.panel > slot'))
          .length,
    );
  },
});
