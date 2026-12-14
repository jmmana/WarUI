import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F08',
  title: 'Expand-all and collapse-all',
  expected:
    'The buttons open or close every item and report the changed and blocked items.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log, button) => {
    button('Expand all', () => log(JSON.stringify(accordion.expandAll())));
    button('Collapse all', () => log(JSON.stringify(accordion.collapseAll())));
  },
});
