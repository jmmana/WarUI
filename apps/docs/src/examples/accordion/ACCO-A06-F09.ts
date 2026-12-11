import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F09',
  title: 'Visible focus rings',
  expected: 'Every header shows a focus ring on keyboard focus.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    button('Focus first header', () => {
      accordion.getItems()[0]!.focus();
      log('Use Tab and the arrow keys to see the ring');
    });
  },
});
