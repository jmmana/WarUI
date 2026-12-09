import {
  cardGroupExample,
  check,
  choice,
  demoCards,
  text,
} from '../../lib/card-group-example.js';

const cards = ['shoes', 'hats', 'shoes', 'bags'].map((category, index) => ({
  ...demoCards('product', 4)[index]!,
  attributes: { 'data-category': category },
}));

export default cardGroupExample({
  featureId: 'CARD-A06-F05',
  title: 'Conditional visibility and filtering',
  expectedBehavior:
    'Only cards matching the filter stay visible; clearing it brings every card back.',
  controls: [
    text('filter', 'Filter (try category:shoes)', 'category:shoes'),
    choice('filter-mode', 'Mode', 'hide', ['hide', 'dim']),
    check('announce-results', 'Announce result count', true),
  ],
  attributes: { label: 'Products' },
  cards,
  apply(group, values) {
    group.filter = String(values['filter']);
    group.filterMode = String(values['filter-mode']) as 'hide';
    group.announceResults = values['announce-results'] === true;
  },
});
