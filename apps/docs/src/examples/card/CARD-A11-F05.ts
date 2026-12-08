import { cardExample, check } from '../../lib/card-example.js';
import { PICTURE } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F05',
  title: 'Lazy media and heavy content initialisation',
  expectedBehavior:
    'The image is not requested while the card is collapsed and off-screen; expanding (or scrolling near) loads it, and release-content gives it up again.',
  controls: [check('release-content', 'Release on collapse', false)],
  attributes: { heading: 'Gallery', collapsible: '', 'lazy-content': '' },
  markup: `<img slot="body" data-lazy-src="${PICTURE}" alt="Illustration" width="160">`,
  group: (card) =>
    reliabilityDemo(card, {
      tools: [
        { label: 'Expand', run: (c) => c.expand() },
        { label: 'Collapse', run: (c) => c.collapse() },
      ],
      events: ['war-content-state-change'],
      report: (c) =>
        `content: ${c.contentState}, image requested: ${c.querySelector('img')?.hasAttribute('src') ? 'yes' : 'no'}`,
    }),
});
