import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F06',
  title: 'Cache inspection and purge',
  expected:
    'Open panels survive eviction until close. Closed panels are purged immediately.',
  controls: [check('enabled', 'Enable alternative mode', true)],
  attributes: () => [['keep-alive', true]],
  setup: (accordion, _v, log, button) => {
    button('Cached IDs', () => log(accordion.getCachedIds().join(', ')));
    button('Evict shipping', () => accordion.evict('shipping'));
    button('Clear cache', () => accordion.clearCache());
    accordion.addEventListener('war-cache-change', () =>
      log(accordion.getCachedIds().join(', ')),
    );
  },
});
