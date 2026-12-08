import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F12',
  title: 'Mode switching',
  expected:
    'Switching to single mode keeps one open item chosen by the strategy.',
  controls: [
    choice('strategy', 'mode-change-strategy', 'keep-first', [
      'keep-first',
      'keep-last-opened',
      'keep-focused',
      'collapse-all',
    ]),
  ],
  attributes: (v) => [
    ['expand-mode', 'multiple'],
    ['mode-change-strategy', String(v.strategy)],
    ['default-expanded', '["shipping","warranty"]'],
  ],
  setup: (accordion, _values, _log, button) => {
    button('Switch to single', () => {
      accordion.expandMode = 'single';
    });
    button('Switch to multiple', () => {
      accordion.expandMode = 'multiple';
    });
  },
});
