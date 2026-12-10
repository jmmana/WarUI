import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F01',
  title: 'Eager mount strategy (default)',
  expected:
    'Every panel is rendered at load, so hidden content is already in the page.',
  controls: [],
  markup: () =>
    faq({
      shipping: ' mount="eager"',
      returns: ' mount="eager"',
      warranty: ' mount="eager"',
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
