import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F08',
  title: 'Intent prefetch',
  expected:
    'Hover or focus for 100ms prepares content once; opening reuses the loaded result.',
  controls: [check('enabled', 'Enable alternative mode', true)],
  attributes: () => [['content-rendering', 'lazy']],
  setup: (accordion, v, log, button) => {
    accordion.prefetchOn = v.enabled ? ['hover', 'focus', 'touchstart'] : [];
    for (const item of accordion.getItems())
      item.loader = () =>
        new Promise((resolve) =>
          setTimeout(() => resolve(`Loaded ${item.header}`), 800),
        );
    button('Prefetch shipping', () => {
      void accordion.prefetch('shipping');
    });
    accordion.addEventListener('war-prefetch-start', () =>
      log('Prefetch started'),
    );
    accordion.addEventListener('war-content-load', () => log('Ready'));
  },
});
