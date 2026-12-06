import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F05',
  title: 'Expandable card with controlled state',
  expectedBehavior:
    'The control toggles the content and war-expand-change reports the value.',
  controls: [
    check('expanded', 'Expanded', false),
    check('accordion', 'Accordion group', false),
  ],
  attributes: { heading: 'What is WarUI?', collapsible: '' },
  markup: '<p slot="body">A framework agnostic component library.</p>',
  apply(card, values) {
    if (values.expanded) card.setAttribute('expanded', '');
    if (values.accordion) card.setAttribute('name', 'faq');
  },
});
