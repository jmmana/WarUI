import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F08',
  title: 'Template-based content',
  expected:
    'The first panel shows a clone of the template and the clone is reused each time it opens.',
  controls: [],
  setup: (accordion, _values, log) => {
    const template = document.createElement('template');
    template.innerHTML = '<p>Rendered from a <strong>template</strong>.</p>';
    accordion.getItems()[0]!.template = template;
    log('template assigned to the first item');
  },
});
