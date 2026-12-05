import {
  chipGroup,
  chipsOf,
  groupExample,
  groupWithChipsSource,
  logEvents,
} from '../../lib/chip-example.js';

const labels = ['Open', 'Assigned to me', 'High priority', 'Has PR'];

export default groupExample(
  {
    featureId: 'CHIP-A04-F04',
    title: 'Filter bar integration',
    description:
      'Setting filters turns the group into a filter bar with an active count live region, a Clear all button and war-filters-change events.',
    expectedBehavior:
      'Toggle filter chips to update the active count; click Clear all to reset all active filters at once.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const group = chipGroup(doc, '', [
        ['label', 'Issue filters'],
        ['selection-mode', 'multiple'],
        ['filters', true],
        ['value', 'Open,High priority'],
      ]);
      group.append(...chipsOf(doc, labels, [['variant', 'filter']]));
      target.append(group);
      logEvents(target, group, ['war-filters-change', 'war-clear']);
    },
  },
  (frame) =>
    groupWithChipsSource(
      frame,
      labels,
      [
        ['label', 'Issue filters'],
        ['selection-mode', 'multiple'],
        ['filters', true],
        ['value', 'Open,High priority'],
      ],
      [['variant', 'filter']],
    ),
);
