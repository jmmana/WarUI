import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F07',
  title: 'Home and End shortcuts',
  expected: 'Home focuses the first header and End the last.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    button('Focus second header', () =>
      accordion.querySelectorAll('war-accordion-item')[1]?.focus(),
    );
  },
});
