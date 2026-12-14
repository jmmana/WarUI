import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F21',
  title: 'Content model introspection and serialization',
  expected:
    'toJSON() returns the mode, open values and a description of every item.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    button('Serialize', () => log(JSON.stringify(accordion.toJSON())));
  },
});
