import {
  avatar,
  avatarExample,
  avatarSource,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F06',
    title: 'Badge and count overlay',
    description:
      'The badge attribute overlays a count or short text on the top-end corner. Counts above badge-max (default 99) show as "99+", and zero or empty values hide the badge. The badge ignores pointer events so the avatar stays clickable, and the count is added to the accessible name.',
    expectedBehavior:
      'Changing the count updates the badge; large numbers are capped and 0 hides it.',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 120,
        min: 0,
        max: 1000,
      },
    ],
    render(target, { count }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          avatar(doc, '', [
            ['name', 'Ada Lovelace'],
            ['size', 'xl'],
            ['badge', String(count)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['badge', '120'],
      ['badge-max', '99'],
    ]),
);
