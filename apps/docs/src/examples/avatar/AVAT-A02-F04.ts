import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F04',
    title: 'Gradient ring for highlights',
    description:
      'ring="gradient" draws a story ring using only colour tokens. The seen attribute turns it neutral, and the accessible name says "new story" or "story seen" so the state is not conveyed by colour alone. The ring is printed exactly and becomes a plain outline in forced-colours mode.',
    expectedBehavior:
      'Toggling seen switches the ring between the colourful and the neutral look.',
    controls: [check('seen', 'Seen', false)],
    render(target, { seen }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['name', 'Ada Lovelace'],
        ['size', 'lg'],
        ['ring', 'gradient'],
      ];
      if (seen) attributes.push(['seen', true]);
      target.append(row(doc, avatar(doc, '', attributes)));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['ring', 'gradient'],
      ['seen', true],
    ]),
);
