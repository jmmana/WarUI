import { cardExample, check } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F03',
  title: 'Vue reactive flag and scoped slot',
  expectedBehavior:
    'The card follows the reactive expanded flag; the actions slot receives the buttons of the template.',
  controls: [check('expanded', 'Expanded', false)],
  attributes: { heading: 'Vue card', collapsible: '' },
  markup:
    '<p slot="body">Body</p><button slot="actions" type="button">Action</button>',
  group: (card) =>
    withTools(
      card,
      [{ label: 'toggleExpanded()', run: (el) => el.toggleExpanded() }],
      ['war-expand-change'],
    ),
});
