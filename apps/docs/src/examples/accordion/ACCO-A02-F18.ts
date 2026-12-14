import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F18',
  title: 'Async guard hooks with pending state',
  expected:
    'The guard answers after a delay; the header is aria-busy until the toggle is allowed or refused.',
  controls: [check('allow', 'Guard allows', true)],
  setup: (accordion, values, log) => {
    accordion.guard = (detail) => {
      log(`guard pending for ${detail.value}`);
      return new Promise((resolve) =>
        setTimeout(() => {
          log(values.allow ? 'allowed' : 'refused');
          resolve(values.allow === true);
        }, 800),
      );
    };
  },
});
