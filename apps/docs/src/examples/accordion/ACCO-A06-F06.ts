import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F06',
  title: 'Up and Down arrow navigation between headers',
  expected: 'Arrows move focus between headers and wrap around.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    button('Focus first header', () =>
      accordion.querySelector('war-accordion-item')?.focus(),
    );
  },
});
