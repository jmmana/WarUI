import { cardExample } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F03',
  title: 'Memory cleanup on disconnect',
  expectedBehavior:
    'Mounting and unmounting cards returns timers, observers, listeners and cached geometry to zero.',
  controls: [],
  attributes: {
    heading: 'FAQ',
    collapsible: '',
    expanded: '',
    'observe-size': '',
  },
  markup: '<p slot="body">Mounted card</p>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [
        { label: 'Unmount', run: (c) => c.remove() },
        { label: 'Mount again', run: (c) => c.parentElement?.prepend(c) },
      ],
      report: (c) => `resources ${JSON.stringify(c.resources)}`,
    }),
});
