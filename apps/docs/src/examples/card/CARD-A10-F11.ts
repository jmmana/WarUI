import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F11',
  title: 'Events reach host listeners',
  expectedBehavior:
    'A listener on the host receives war-expand-change even though the toggle lives in the shadow tree.',
  controls: [check('collapsible', 'Collapsible', true)],
  attributes: { heading: 'Composed events' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) => {
    const wrap = withTools(card, [], ['war-expand-change']);
    return wrap;
  },
});
