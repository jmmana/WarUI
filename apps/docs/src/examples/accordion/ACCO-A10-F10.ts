import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F10',
  title: 'getState snapshot',
  expected: 'getState returns the open values and the item values in order.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  setup: (accordion, _values, log, button) => {
    button('getState()', () => log(JSON.stringify(accordion.getState())));
  },
});
