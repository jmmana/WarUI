import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A05-F07',
  title: 'Deferred mounting',
  expected:
    'Content prepares one panel per idle callback; visible mode waits for intersection.',
  controls: [check('enabled', 'Enable alternative mode', true)],
  attributes: (v) => [
    ['content-rendering', 'lazy'],
    ['defer-mount', v.enabled ? 'visible' : 'idle'],
  ],
  setup: (accordion, _v, log) => {
    let count = 0;
    accordion.addEventListener('war-mounted', () =>
      log(`Prepared ${++count} panels`),
    );
  },
});
