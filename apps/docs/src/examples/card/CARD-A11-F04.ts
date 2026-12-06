import { cardExample, check } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F04',
  title: 'Content size observation without thrashing',
  expectedBehavior:
    'Changing the content height is picked up once per turn; rapid changes are coalesced and a collapsed card does not observe at all.',
  controls: [check('expanded', 'Expanded', true)],
  attributes: { heading: 'Resizable', collapsible: '', 'observe-size': '' },
  markup: '<div slot="body" id="grow" style="height:60px">Content</div>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [
        {
          label: 'Grow content',
          run: (c) => {
            const body = c.querySelector<HTMLElement>('#grow');
            if (body) body.style.height = `${body.offsetHeight + 40}px`;
          },
        },
      ],
      events: ['war-size-change'],
      report: (c) =>
        `size events received: ${c.perf.resizeEvents}, handled: ${c.perf.resizeHandled}, observers: ${c.resources.observers}`,
    }),
});
