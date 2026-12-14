import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F07',
  title: 'Imperative open, close and toggle',
  expected: 'open, close and toggle return a status object.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    button('open(shipping)', () =>
      log(JSON.stringify(accordion.open('shipping'))),
    );
    button('close(shipping)', () =>
      log(JSON.stringify(accordion.close('shipping'))),
    );
    button('toggle(returns)', () =>
      log(JSON.stringify(accordion.toggle('returns'))),
    );
  },
});
