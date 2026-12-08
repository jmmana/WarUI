import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F07',
  title: 'Server markup and hydration',
  expectedBehavior:
    'Server-rendered markup shows its content at once; the upgraded card adopts ssr-expanded and reports a mismatch.',
  controls: [check('ssr-expanded', 'Server expanded', true)],
  attributes: { heading: 'Hydrated', collapsible: '' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(card, [], ['war-hydrate'], 'Waiting for hydration'),
});
