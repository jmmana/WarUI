import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A02-F10',
    title: 'Date and time separators',
    description: 'Show a locale-aware date such as Today.',
    expectedBehavior: 'Today and yesterday read as relative text.',
    controls: [
      choice('date', 'Date', 'today', ['today', 'yesterday', '2026-01-15']),
    ],
    render(target, { date }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        [
          'date',
          date === 'today'
            ? new Date().toISOString()
            : date === 'yesterday'
              ? new Date(Date.now() - 864e5).toISOString()
              : String(date),
        ],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) => dividerSource(frame, '', [['date', '2026-01-15']]),
);
