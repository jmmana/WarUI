import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F15',
  title: 'State persistence to local or session storage',
  expected:
    'Open values are saved under the key and restored on the next load.',
  controls: [choice('storage', 'Storage', 'session', ['session', 'local'])],
  attributes: (v) => [
    ['persist-key', 'war-accordion-demo'],
    ['persist-storage', String(v.storage)],
    ['expand-mode', 'multiple'],
  ],
  setup: (accordion, values, log) => {
    const store = values.storage === 'local' ? localStorage : sessionStorage;
    accordion.addEventListener('war-expanded-change', () =>
      log(`saved: ${store.getItem('war-accordion-demo')}`),
    );
  },
});
