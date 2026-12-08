import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F08',
  title: 'Typed event map',
  expectedBehavior:
    'WarCardEventMap gives every event its detail type: card.addEventListener("war-drop", (e) => e.detail.from) compiles with autocomplete.',
  controls: [check('collapsible', 'Collapsible', true)],
  attributes: { heading: 'Typed events' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(card, [], ['war-expand-change', 'war-select-change', 'war-drop']),
});
