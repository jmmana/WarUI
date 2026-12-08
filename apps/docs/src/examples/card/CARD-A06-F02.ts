import {
  cardGroupExample,
  check,
  demoCards,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F02',
  title: 'Accordion-style exclusive expansion',
  expectedBehavior:
    'With exclusive expansion on, opening a card closes the one that was open.',
  controls: [check('exclusive-expand', 'Exclusive', true)],
  attributes: { label: 'Questions' },
  cards: demoCards('question', 3, { collapsible: '' }),
  apply(group, values) {
    group.exclusiveExpand = values['exclusive-expand'] === true;
  },
});
