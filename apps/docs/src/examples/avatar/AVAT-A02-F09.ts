import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F09',
    title: 'Overlay on hover',
    description:
      'The overlay attribute shows a glyph over the avatar on hover and on keyboard focus inside it, for example an edit icon in an upload flow. Put a real button in the overlay slot to make it actionable. Touch devices (no hover) always show the overlay, and disabled avatars never do.',
    expectedBehavior:
      'Hovering the avatar reveals the edit glyph; disabling it removes the overlay.',
    controls: [check('disabled', 'Disabled', false)],
    render(target, { disabled }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['name', 'Ada Lovelace'],
        ['size', 'xl'],
        ['overlay', '✎'],
      ];
      if (disabled) attributes.push(['disabled', true]);
      target.append(row(doc, avatar(doc, '', attributes)));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['overlay', '✎'],
    ]),
);
