import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F05',
    title: 'Status indicator',
    description:
      'The status attribute shows a dot for online, away, busy or offline in the corner chosen by status-position (logical corners, so they flip in right-to-left text). Each status has its own glyph and is added to the accessible name, so colour is not the only cue. Unknown statuses are ignored.',
    expectedBehavior:
      'Choosing a status changes the dot colour and glyph; an unknown status shows no dot.',
    controls: [
      choice('status', 'Status', 'online', [
        'online',
        'away',
        'busy',
        'offline',
        'unknown',
      ]),
    ],
    render(target, { status }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Ada Lovelace'],
            ['size', 'xl'],
            ['status', String(status)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['status', 'online'],
      ['status-position', 'bottom-end'],
    ]),
);
