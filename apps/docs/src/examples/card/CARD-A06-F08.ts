import { cardGroupExample, choice } from '../../lib/card-group-example.js';

const tasks = [
  ['Write docs', '3', '2026-12-10'],
  ['Fix bug', '1', '2026-12-04'],
  ['Review PR', '2', '2026-12-07'],
  ['Plan sprint', '3', '2026-12-01'],
].map(([heading, priority, due], index) => ({
  id: `task${index + 1}`,
  heading: heading!,
  attributes: { 'data-priority': priority!, 'data-due': due!, interactive: '' },
}));

export default cardGroupExample({
  featureId: 'CARD-A06-F08',
  title: 'Sortable card collections',
  expectedBehavior:
    'Choosing a sort key reorders the cards; choosing none restores the original order.',
  controls: [
    choice('sort-by', 'Sort by', 'priority', [
      '',
      'priority',
      'due',
      'heading',
    ]),
    choice('sort-direction', 'Direction', 'asc', ['asc', 'desc']),
  ],
  attributes: { label: 'Tasks' },
  cards: tasks,
  apply(group, values) {
    group.sortBy = String(values['sort-by']);
    group.sortDirection = String(values['sort-direction']) as 'asc';
  },
});
