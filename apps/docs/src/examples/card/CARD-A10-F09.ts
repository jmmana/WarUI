import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F09',
  title: 'Controlled and uncontrolled expansion',
  expectedBehavior:
    'A controlled card only reports the request and follows expanded; an uncontrolled card owns its state and seeds it from default-expanded.',
  controls: [
    check('controlled', 'Controlled', false),
    check('default-expanded', 'default-expanded', true),
  ],
  attributes: { heading: 'Who owns it?', collapsible: '' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(
      card,
      [{ label: 'Set expanded = true', run: (el) => (el.expanded = true) }],
      ['war-expand-change'],
    ),
});
