import {
  avatar,
  avatarExample,
  avatarSource,
  choice,
  panel,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F05',
    title: 'Data as text alternative',
    description:
      'The image, initials and status are also available as text, linked to the avatar by description. text-alternative shows it, keeps it for assistive technology only, or hides it.',
    expectedBehavior:
      'Choosing "visible" shows the text form below the avatar and it matches the visual state.',
    controls: [
      choice('visibility', 'Visibility', 'visible', [
        'visible',
        'sr-only',
        'hidden',
      ]),
    ],
    render(target, { visibility }) {
      const doc = target.ownerDocument;
      target.append(
        panel(
          doc,
          avatar(doc, '', [
            ['name', 'Ana Lopez'],
            ['status', 'away'],
            ['selectable', true],
            ['selected', true],
            ['text-alternative', String(visibility)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['status', 'away'],
      ['selectable', true],
      ['selected', true],
      ['text-alternative', 'visible'],
    ]),
);
