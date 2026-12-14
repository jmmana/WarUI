import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F02',
  title: 'Lazy mount on first open',
  expected:
    'A panel is created the first time its item opens and stays afterwards.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' mount="lazy"',
      returns: ' mount="lazy"',
      warranty: ' mount="lazy"',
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
