import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F01',
  title: 'React component, ref and state',
  expectedBehavior:
    'The card stays in sync with the React state; focus(), expand() and collapse() are called through the ref.',
  controls: [check('expanded', 'Expanded', false)],
  attributes: { heading: 'FAQ', collapsible: '', interactive: '' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(
      card,
      [
        { label: 'focus()', run: (el) => el.focus() },
        { label: 'expand()', run: (el) => el.expand() },
        { label: 'collapse()', run: (el) => el.collapse() },
      ],
      ['war-expand-change'],
    ),
});
