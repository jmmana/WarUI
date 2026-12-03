import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F11',
    title: 'Verified and role marks',
    description:
      'The mark attribute shows a verified check, a staff star or a crown on the bottom-start corner. When a status sits on that corner the mark moves to the top-start corner, so they never overlap. The mark name is added to the accessible name, and the mark slot accepts custom art.',
    expectedBehavior:
      'Choosing a mark changes the glyph in the corner; an unknown mark shows nothing.',
    controls: [
      choice('mark', 'Mark', 'verified', [
        'verified',
        'staff',
        'crown',
        'unknown',
      ]),
    ],
    render(target, { mark }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Ada Lovelace'],
            ['size', 'xl'],
            ['mark', String(mark)],
            ['status', 'online'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['mark', 'verified'],
    ]),
);
