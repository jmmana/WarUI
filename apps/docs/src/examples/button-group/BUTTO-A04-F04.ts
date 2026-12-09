import {
  buttonGroup,
  buttonGroupExample,
  buttonGroupSource,
  choice,
  logEvents,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F04',
    title: 'Date range and quick filters',
    description:
      'Quick filters for day, week, month and custom ISO date ranges with structured range data and validation.',
    expectedBehavior:
      'Clicking a preset emits war-button-group-range-change with start, end, valid and data; invalid custom ranges mark aria-invalid.',
    controls: [
      choice('customRange', 'Custom range', 'valid', ['valid', 'invalid']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const invalid = values.customRange === 'invalid';
      const group = buttonGroup(doc, '', [
        ['label', 'Date range'],
        ['pattern', 'range'],
        ['value', invalid ? 'custom' : 'week'],
        ['range-start', invalid ? '2026-08-20' : '2026-08-01'],
        ['range-end', invalid ? '2026-08-10' : '2026-08-15'],
      ]);
      logEvents(doc, target, group, ['war-button-group-range-change']);
    },
  },
  (frame) =>
    buttonGroupSource(frame, '', [
      ['label', 'Date range'],
      ['pattern', 'range'],
      ['value', 'week'],
      ['range-start', '2026-08-01'],
      ['range-end', '2026-08-15'],
    ]),
);
