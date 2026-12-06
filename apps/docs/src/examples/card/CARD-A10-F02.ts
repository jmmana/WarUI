import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F02',
  title: 'Angular binding with OnPush',
  expectedBehavior:
    'Property and event bindings keep the card in step with the component state, with default and OnPush change detection.',
  controls: [
    check('expanded', 'Expanded input', true),
    check('collapsible', 'Collapsible', true),
  ],
  attributes: { heading: 'Angular card' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(card, [], ['war-expand-change', 'war-select-change']),
});
