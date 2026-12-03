import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F03',
    title: 'Border and ring',
    description:
      'The bordered attribute draws a ring around the avatar and ring-color sets its colour. The ring is painted outside the box, so toggling it never moves the surrounding layout. Width follows --war-avatar-ring-width. Invalid colours are ignored.',
    expectedBehavior:
      'Toggling the ring adds or removes the outline without shifting neighbouring avatars.',
    controls: [check('bordered', 'Bordered', true)],
    render(target, { bordered }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['name', 'Ada Lovelace'],
        ['size', 'lg'],
      ];
      if (bordered) attributes.push(['bordered', true]);
      target.append(
        row(
          doc,
          avatar(doc, '', [['name', 'Alan Turing'], ['size', 'lg']]),
          avatar(doc, '', attributes),
          avatar(doc, '', [['name', 'Grace Hopper'], ['size', 'lg']]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['bordered', true],
    ]),
);
