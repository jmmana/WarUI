import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F01',
  title: 'Single-open mode',
  expected: 'Opening an item closes the previously open one.',
  controls: [],
  setup: (accordion, _values, log) => {
    accordion.addEventListener('war-expanded-change', (event) =>
      log(`expanded: ${JSON.stringify((event as CustomEvent).detail.values)}`),
    );
  },
});
