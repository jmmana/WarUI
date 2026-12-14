import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F19',
  title: 'Guards in bulk operations with partial results',
  expected: 'expandAll reports which items opened and which a guard refused.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log, button) => {
    accordion.guard = (detail) => detail.value !== 'returns';
    button('Expand all', () => log(JSON.stringify(accordion.expandAll())));
  },
});
