import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F05',
    title: 'Status semantics',
    description:
      'The status attribute maps online, busy, away, error and offline to a colour, a glyph and text, so meaning never depends on colour alone. Screen readers read the status name even when custom text is shown. Unknown statuses are ignored.',
    expectedBehavior:
      'Choosing a status changes the colour, glyph and text together; an unknown status shows a plain neutral badge.',
    controls: [
      choice('status', 'Status', 'online', [
        'online',
        'busy',
        'away',
        'error',
        'offline',
        'unknown',
      ]),
    ],
    render(target, { status }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['status', String(status)],
            ['appearance', 'soft'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'online'],
      ['appearance', 'soft'],
    ]),
);
