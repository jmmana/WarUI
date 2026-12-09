import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F02',
  title: 'Multi-open mode',
  expected: 'In multiple mode items open and close independently.',
  controls: [choice('mode', 'expand-mode', 'multiple', ['single', 'multiple'])],
  attributes: (v) => [['expand-mode', String(v.mode)]],
  setup: (accordion, _values, log) => {
    accordion.addEventListener('war-expanded-change', (event) =>
      log(`expanded: ${JSON.stringify((event as CustomEvent).detail.values)}`),
    );
  },
});
