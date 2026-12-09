import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F17',
  title: 'Per-item overrides for trigger and indicator',
  expected:
    'Each item can choose its own trigger, indicator position and indicator content.',
  controls: [],
  markup: () =>
    `${item('a', 'Click (default)')}${item('b', 'Double-click', ' trigger="dblclick"')}${item('c', 'Indicator at start', ' indicator-position="start"')}${item('d', 'No indicator', ' indicator-position="none"')}`,
});
