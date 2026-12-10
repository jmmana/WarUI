import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F05',
  title: 'Consistent event payload envelope',
  expected: 'Every event detail has value, index, expanded and source.',
  controls: [],
  setup: (accordion, _values, log) => {
    for (const name of [
      'before-expand',
      'before-collapse',
      'item-expand',
      'item-collapse',
    ])
      accordion.addEventListener(`war-${name}`, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
  },
});
