import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F15',
  title: 'Coordinated transitions in single-expand mode',
  expected:
    'In single mode the open item closes while the new one opens, both animated.',
  controls: [],
  attributes: () => [
    ['duration', '500'],
    ['expand-mode', 'single'],
  ],
});
