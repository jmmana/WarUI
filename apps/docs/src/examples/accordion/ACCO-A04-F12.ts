import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F12',
  title: 'Lazy content lifecycle',
  expected:
    'Lazy content mounts before expansion; lazy-unmount removes it after collapse ends.',
  controls: [check('enabled', 'Enable alternative mode', true)],
  attributes: (v) => [
    ['content-rendering', v.enabled ? 'lazy-unmount' : 'lazy'],
  ],
  setup: (accordion, _v, log) => {
    let count = 0;
    accordion.addEventListener('war-content-mounted', () =>
      log(`Mount count: ${++count}`),
    );
  },
});
