import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F19',
  title: 'Programmatic API and locked items',
  expected:
    'Buttons open items; with collapsible=false the last open item is locked.',
  controls: [],
  attributes: () => [['collapsible', 'false']],
  setup: (accordion, _values, log, button) => {
    button('Open returns', () => log(accordion.open('returns').status));
    button('Close returns', () => log(accordion.close('returns').status));
  },
});
