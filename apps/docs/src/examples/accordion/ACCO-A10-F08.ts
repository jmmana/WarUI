import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F08',
  title: 'expandAll and collapseAll',
  expected: 'The methods return the changed and blocked values.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log, button) => {
    button('expandAll()', () => log(JSON.stringify(accordion.expandAll())));
    button('collapseAll()', () => log(JSON.stringify(accordion.collapseAll())));
  },
});
