import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F04',
  title: 'Blazor parameters and calls',
  expectedBehavior:
    'Parameters set properties; Expanded and the war-expand-change callback keep C# state and the card in sync.',
  controls: [check('expanded', 'Expanded parameter', false)],
  attributes: { heading: 'Blazor card', collapsible: '' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(
      card,
      [{ label: 'Expand', run: (el) => el.expand() }],
      ['war-expand-change'],
    ),
});
