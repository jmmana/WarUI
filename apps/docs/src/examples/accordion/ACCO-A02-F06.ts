import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F06',
  title: 'Controlled state',
  expected:
    'Only the expanded property changes what is open; clicks emit the requested values.',
  controls: [check('accept', 'Parent accepts changes', true)],
  setup: (accordion, values, log) => {
    accordion.expanded = ['shipping'];
    accordion.addEventListener('war-expanded-change', (event) => {
      const next = (event as CustomEvent<{ values: string[] }>).detail.values;
      log(`requested: ${JSON.stringify(next)}`);
      if (values.accept) accordion.expanded = next;
    });
  },
});
