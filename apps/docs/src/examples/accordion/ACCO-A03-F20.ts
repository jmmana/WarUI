import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F20',
  title: 'RTL and logical indicator placement',
  expected: 'In RTL the end chevron is on the left.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.dir = 'rtl';
  },
});
