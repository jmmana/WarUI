import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F08',
    title: 'Badge on the FAB',
    description:
      'badge shows a count (truncated above badge-max) or a dot at the inline end corner. It is decorative; badge-label describes it.',
    expectedBehavior:
      'Changing the count updates the badge; 0 or invalid values hide it.',
    controls: [choice('badge', 'Badge', '5', ['dot', '5', '120', '0'])],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Inbox'],
        ['badge', String(values.badge)],
        ['badge-label', 'Unread messages'],
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Inbox'],
      ['badge', '5'],
      ['badge-label', 'Unread messages'],
    ]),
);
