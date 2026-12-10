import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F01',
  title: 'Listening to expand and collapse events',
  expected: 'war-item-expand and war-item-collapse fire for each change.',
  controls: [],
  setup: (accordion, _values, log) => {
    for (const name of ['item-expand', 'item-collapse'])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name}: ${(event as CustomEvent).detail.value}`),
      );
  },
});
